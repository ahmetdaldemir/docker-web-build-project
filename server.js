const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { spawn, exec } = require('child_process');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend/dist')));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.originalname.endsWith('.yml') || file.originalname.endsWith('.yaml')) {
      cb(null, true);
    } else {
      cb(new Error('Sadece .yml ve .yaml dosyaları yüklenebilir!'), false);
    }
  }
});

// Store active processes
const activeProcesses = new Map();

// Store active container log streams
const activeLogStreams = new Map();

// API Routes
app.get('/api/status', (req, res) => {
  res.json({
    activeProcesses: Array.from(activeProcesses.keys()),
    timestamp: new Date().toISOString()
  });
});

// Upload Docker Compose file
app.post('/api/upload-compose', upload.single('composeFile'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Dosya yüklenmedi' });
    }
    
    res.json({
      message: 'Docker Compose dosyası başarıyla yüklendi',
      filename: req.file.filename,
      path: req.file.path
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// List uploaded files
app.get('/api/files', (req, res) => {
  try {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      return res.json({ files: [] });
    }
    
    const files = fs.readdirSync(uploadDir)
      .filter(file => file.endsWith('.yml') || file.endsWith('.yaml'))
      .map(file => ({
        name: file,
        path: path.join(uploadDir, file),
        size: fs.statSync(path.join(uploadDir, file)).size,
        modified: fs.statSync(path.join(uploadDir, file)).mtime
      }));
    
    res.json({ files });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/start-compose', (req, res) => {
  const { composeFile = 'docker-compose.yml', projectName } = req.body;
  
  if (activeProcesses.has(composeFile)) {
    return res.status(400).json({ error: 'Process already running for this compose file' });
  }

  try {
    // Check if file exists in uploads directory first, then in root
    let filePath = composeFile;
    const uploadPath = path.join(__dirname, 'uploads', composeFile);
    const rootPath = path.join(__dirname, composeFile);
    
    if (fs.existsSync(uploadPath)) {
      filePath = uploadPath;
    } else if (fs.existsSync(rootPath)) {
      filePath = rootPath;
    } else {
      return res.status(404).json({ error: `Docker Compose dosyası bulunamadı: ${composeFile}` });
    }

    const args = ['compose', '-f', filePath, 'up', '--build'];
    if (projectName) {
      args.push('-p', projectName);
    }

    const process = spawn('docker', args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    activeProcesses.set(composeFile, process);

    // Handle process output
    process.stdout.on('data', (data) => {
      const output = data.toString();
      io.emit('compose-output', {
        file: composeFile,
        type: 'stdout',
        data: output,
        timestamp: new Date().toISOString()
      });
    });

    process.stderr.on('data', (data) => {
      const output = data.toString();
      io.emit('compose-output', {
        file: composeFile,
        type: 'stderr',
        data: output,
        timestamp: new Date().toISOString()
      });
    });

    process.on('close', (code) => {
      activeProcesses.delete(composeFile);
      io.emit('compose-finished', {
        file: composeFile,
        code: code,
        timestamp: new Date().toISOString()
      });
    });

    process.on('error', (error) => {
      activeProcesses.delete(composeFile);
      io.emit('compose-error', {
        file: composeFile,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    });

    res.json({ 
      message: 'Docker Compose started successfully',
      composeFile: composeFile,
      pid: process.pid
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/stop-compose', (req, res) => {
  const { composeFile } = req.body;
  
  const process = activeProcesses.get(composeFile);
  if (!process) {
    return res.status(404).json({ error: 'Process not found' });
  }

  try {
    process.kill('SIGTERM');
    activeProcesses.delete(composeFile);
    res.json({ message: 'Docker Compose stopped successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('status-update', {
    activeProcesses: Array.from(activeProcesses.keys()),
    timestamp: new Date().toISOString()
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Docker Container Management APIs

// List all containers
app.get('/api/containers', (req, res) => {
  exec('docker ps -a --format "{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.Ports}}|{{.CreatedAt}}"', (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    
    const containers = stdout.trim().split('\n')
      .filter(line => line.trim())
      .map(line => {
        const [id, names, image, status, ports, createdAt] = line.split('|');
        return {
          id: id.substring(0, 12), // Short ID
          fullId: id,
          names,
          image,
          status,
          ports: ports || 'No ports',
          createdAt,
          isRunning: status.includes('Up')
        };
      });
    
    res.json({ containers });
  });
});

// Get container details and modules
app.get('/api/containers/:id', (req, res) => {
  const containerId = req.params.id;
  
  // Get container details
  exec(`docker inspect ${containerId}`, (error, stdout, stderr) => {
    if (error) {
      return res.status(404).json({ error: 'Container not found' });
    }
    
    try {
      const containerInfo = JSON.parse(stdout)[0];
      
      // Get running processes in container
      exec(`docker exec ${containerId} ps aux 2>/dev/null || echo "Cannot access processes"`, (procError, procStdout) => {
        const processes = procError ? [] : procStdout.trim().split('\n').slice(1).map(line => {
          const parts = line.trim().split(/\s+/);
          return {
            user: parts[0],
            pid: parts[1],
            cpu: parts[2],
            mem: parts[3],
            command: parts.slice(10).join(' ')
          };
        });
        
        // Get installed packages (if available)
        exec(`docker exec ${containerId} dpkg -l 2>/dev/null | head -20 || docker exec ${containerId} rpm -qa 2>/dev/null | head -20 || echo "Package list not available"`, (pkgError, pkgStdout) => {
          const packages = pkgError ? [] : pkgStdout.trim().split('\n').filter(line => line.trim());
          
          res.json({
            container: {
              id: containerInfo.Id,
              name: containerInfo.Name,
              image: containerInfo.Config.Image,
              status: containerInfo.State.Status,
              created: containerInfo.Created,
              ports: containerInfo.NetworkSettings.Ports,
              env: containerInfo.Config.Env,
              cmd: containerInfo.Config.Cmd,
              workingDir: containerInfo.Config.WorkingDir
            },
            processes,
            packages: packages.slice(0, 20) // Limit to first 20 packages
          });
        });
      });
    } catch (parseError) {
      res.status(500).json({ error: 'Failed to parse container information' });
    }
  });
});

// Start container logs streaming
app.post('/api/containers/:id/logs/start', (req, res) => {
  const containerId = req.params.id;
  
  if (activeLogStreams.has(containerId)) {
    return res.status(400).json({ error: 'Log stream already active for this container' });
  }
  
  const logProcess = spawn('docker', ['logs', '-f', '--tail', '100', containerId], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  activeLogStreams.set(containerId, logProcess);
  
  logProcess.stdout.on('data', (data) => {
    io.emit('container-log', {
      containerId,
      type: 'stdout',
      data: data.toString(),
      timestamp: new Date().toISOString()
    });
  });
  
  logProcess.stderr.on('data', (data) => {
    io.emit('container-log', {
      containerId,
      type: 'stderr',
      data: data.toString(),
      timestamp: new Date().toISOString()
    });
  });
  
  logProcess.on('close', () => {
    activeLogStreams.delete(containerId);
    io.emit('container-log-end', { containerId });
  });
  
  res.json({ message: 'Log streaming started' });
});

// Stop container logs streaming
app.post('/api/containers/:id/logs/stop', (req, res) => {
  const containerId = req.params.id;
  const logProcess = activeLogStreams.get(containerId);
  
  if (!logProcess) {
    return res.status(404).json({ error: 'No active log stream for this container' });
  }
  
  logProcess.kill();
  activeLogStreams.delete(containerId);
  
  res.json({ message: 'Log streaming stopped' });
});

// Container management actions
app.post('/api/containers/:id/:action', (req, res) => {
  const containerId = req.params.id;
  const action = req.params.action;
  
  const validActions = ['start', 'stop', 'restart', 'remove'];
  if (!validActions.includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }
  
  let command;
  switch (action) {
    case 'start':
      command = `docker start ${containerId}`;
      break;
    case 'stop':
      command = `docker stop ${containerId}`;
      break;
    case 'restart':
      command = `docker restart ${containerId}`;
      break;
    case 'remove':
      command = `docker rm -f ${containerId}`;
      break;
  }
  
  exec(command, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    
    io.emit('container-action', {
      containerId,
      action,
      result: stdout || stderr,
      timestamp: new Date().toISOString()
    });
    
    res.json({ 
      message: `Container ${action} successful`,
      result: stdout || stderr
    });
  });
});

// AI Compose Generator API
app.post('/api/generate-compose', (req, res) => {
  const { projectName, requirements, ports, volumes, environment } = req.body;
  
  try {
    // AI-like Docker Compose generation based on requirements
    const composeContent = generateDockerCompose({
      projectName: projectName || 'generated-project',
      requirements: requirements || '',
      ports: ports || '',
      volumes: volumes || '',
      environment: environment || ''
    });
    
    res.json({
      composeContent,
      message: 'Docker Compose dosyası başarıyla oluşturuldu'
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI-like Docker Compose generator function
function generateDockerCompose({ projectName, requirements, ports, volumes, environment }) {
  const services = {};
  const networks = {};
  const volumes_config = {};
  
  // Parse requirements and generate services
  const reqLower = requirements.toLowerCase();
  
  // Web Server Detection
  if (reqLower.includes('php') || reqLower.includes('apache') || reqLower.includes('nginx')) {
    const phpVersion = reqLower.match(/php\s*(\d+\.?\d*)/)?.[1] || '8.1';
    services.web = {
      image: `php:${phpVersion}-apache`,
      container_name: `${projectName}_web`,
      ports: ['80:80'],
      volumes: ['./app:/var/www/html'],
      environment: ['APACHE_DOCUMENT_ROOT=/var/www/html']
    };
  }
  
  if (reqLower.includes('nginx')) {
    services.nginx = {
      image: 'nginx:alpine',
      container_name: `${projectName}_nginx`,
      ports: ['80:80', '443:443'],
      volumes: ['./nginx.conf:/etc/nginx/nginx.conf', './app:/var/www/html'],
      depends_on: services.web ? ['web'] : []
    };
  }
  
  // Database Detection
  if (reqLower.includes('mysql') || reqLower.includes('mariadb')) {
    services.database = {
      image: reqLower.includes('mariadb') ? 'mariadb:latest' : 'mysql:8.0',
      container_name: `${projectName}_database`,
      ports: ['3306:3306'],
      environment: [
        'MYSQL_ROOT_PASSWORD=rootpassword',
        'MYSQL_DATABASE=app',
        'MYSQL_USER=appuser',
        'MYSQL_PASSWORD=apppassword'
      ],
      volumes: ['mysql_data:/var/lib/mysql']
    };
    volumes_config.mysql_data = {};
  }
  
  if (reqLower.includes('postgres') || reqLower.includes('postgresql')) {
    services.database = {
      image: 'postgres:15',
      container_name: `${projectName}_database`,
      ports: ['5432:5432'],
      environment: [
        'POSTGRES_DB=app',
        'POSTGRES_USER=appuser',
        'POSTGRES_PASSWORD=apppassword'
      ],
      volumes: ['postgres_data:/var/lib/postgresql/data']
    };
    volumes_config.postgres_data = {};
  }
  
  if (reqLower.includes('mongodb') || reqLower.includes('mongo')) {
    services.database = {
      image: 'mongo:6.0',
      container_name: `${projectName}_database`,
      ports: ['27017:27017'],
      environment: [
        'MONGO_INITDB_ROOT_USERNAME=admin',
        'MONGO_INITDB_ROOT_PASSWORD=password123',
        'MONGO_INITDB_DATABASE=app'
      ],
      volumes: ['mongo_data:/data/db']
    };
    volumes_config.mongo_data = {};
  }
  
  // Cache Detection
  if (reqLower.includes('redis')) {
    services.cache = {
      image: 'redis:alpine',
      container_name: `${projectName}_cache`,
      ports: ['6379:6379'],
      command: 'redis-server --requirepass redis123'
    };
  }
  
  if (reqLower.includes('memcached')) {
    services.cache = {
      image: 'memcached:alpine',
      container_name: `${projectName}_cache`,
      ports: ['11211:11211']
    };
  }
  
  // Node.js Detection
  if (reqLower.includes('node') || reqLower.includes('express') || reqLower.includes('react')) {
    const nodeVersion = reqLower.match(/node\s*(\d+\.?\d*)/)?.[1] || '18';
    services.app = {
      image: `node:${nodeVersion}-alpine`,
      container_name: `${projectName}_app`,
      ports: ['3000:3000'],
      volumes: ['./app:/app', '/app/node_modules'],
      working_dir: '/app',
      command: 'npm start'
    };
  }
  
  // Python Detection
  if (reqLower.includes('python') || reqLower.includes('django') || reqLower.includes('flask')) {
    const pythonVersion = reqLower.match(/python\s*(\d+\.?\d*)/)?.[1] || '3.11';
    services.app = {
      image: `python:${pythonVersion}-slim`,
      container_name: `${projectName}_app`,
      ports: ['8000:8000'],
      volumes: ['./app:/app'],
      working_dir: '/app',
      command: 'python manage.py runserver 0.0.0.0:8000'
    };
  }
  
  // Add custom ports if specified
  if (ports) {
    const portPairs = ports.split(',').map(p => p.trim());
    Object.keys(services).forEach(serviceName => {
      if (services[serviceName].ports) {
        services[serviceName].ports = [...services[serviceName].ports, ...portPairs];
      }
    });
  }
  
  // Add custom volumes if specified
  if (volumes) {
    const volumePairs = volumes.split(',').map(v => v.trim());
    Object.keys(services).forEach(serviceName => {
      if (services[serviceName].volumes) {
        services[serviceName].volumes = [...services[serviceName].volumes, ...volumePairs];
      }
    });
  }
  
  // Add custom environment variables if specified
  if (environment) {
    const envVars = environment.split(',').map(e => e.trim());
    Object.keys(services).forEach(serviceName => {
      if (services[serviceName].environment) {
        services[serviceName].environment = [...services[serviceName].environment, ...envVars];
      }
    });
  }
  
  // Add network configuration
  networks.app_network = {
    driver: 'bridge'
  };
  
  // Add network to all services
  Object.keys(services).forEach(serviceName => {
    services[serviceName].networks = ['app_network'];
  });
  
  // Generate YAML content
  let yaml = `version: '3.8'

services:
`;
  
  Object.keys(services).forEach(serviceName => {
    yaml += `  ${serviceName}:\n`;
    const service = services[serviceName];
    
    Object.keys(service).forEach(key => {
      if (Array.isArray(service[key])) {
        yaml += `    ${key}:\n`;
        service[key].forEach(item => {
          yaml += `      - ${item}\n`;
        });
      } else if (typeof service[key] === 'object') {
        yaml += `    ${key}:\n`;
        Object.keys(service[key]).forEach(subKey => {
          yaml += `      ${subKey}: ${service[key][subKey]}\n`;
        });
      } else {
        yaml += `    ${key}: ${service[key]}\n`;
      }
    });
    yaml += '\n';
  });
  
  if (Object.keys(volumes_config).length > 0) {
    yaml += `volumes:\n`;
    Object.keys(volumes_config).forEach(volumeName => {
      yaml += `  ${volumeName}:\n`;
    });
    yaml += '\n';
  }
  
  if (Object.keys(networks).length > 0) {
    yaml += `networks:\n`;
    Object.keys(networks).forEach(networkName => {
      yaml += `  ${networkName}:\n`;
      Object.keys(networks[networkName]).forEach(key => {
        yaml += `    ${key}: ${networks[networkName][key]}\n`;
      });
    });
  }
  
  return yaml;
}

// Serve Vue.js app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/dist/index.html'));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to view the application`);
});
