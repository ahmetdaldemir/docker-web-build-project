<template>
  <div class="dashboard">
    <!-- Modern Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-left">
          <div class="logo">
            <i class="fab fa-docker"></i>
            <span>Docker Compose Monitor</span>
          </div>
        </div>
        <div class="header-right">
          <div class="connection-status" :class="{ connected: isConnected }">
            <i class="fas fa-circle"></i>
            <span>{{ isConnected ? 'Bağlı' : 'Bağlantı Kesildi' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-layout">
      <!-- Sidebar -->
      <div class="sidebar">
        <div class="sidebar-section">
          <h3>Docker Compose</h3>
          <div class="compose-controls">
            <div class="form-group">
              <label>Compose Dosyası</label>
              <div class="file-input-group">
                <input 
                  v-model="composeFile" 
                  type="text" 
                  placeholder="docker-compose.yml"
                  class="form-input"
                  list="compose-files"
                >
                <datalist id="compose-files">
                  <option v-for="file in uploadedFiles" :key="file.name" :value="file.name"></option>
                </datalist>
                <button @click="$refs.fileInput.click()" class="upload-btn">
                  <i class="fas fa-upload"></i>
                </button>
                <input 
                  type="file" 
                  ref="fileInput"
                  @change="handleFileUpload"
                  accept=".yml,.yaml"
                  style="display: none"
                >
              </div>
              <span v-if="uploadStatus" class="upload-status" :class="uploadStatus.type">
                {{ uploadStatus.message }}
              </span>
            </div>
            
            <div class="form-group">
              <label>Proje Adı</label>
              <input 
                v-model="projectName" 
                type="text" 
                placeholder="my-project"
                class="form-input"
              >
            </div>
            
            <div class="action-buttons">
              <button 
                @click="startCompose" 
                :disabled="isRunning"
                class="btn btn-primary"
              >
                <i class="fas fa-play"></i>
                Başlat
              </button>
              <button 
                @click="stopCompose" 
                :disabled="!isRunning"
                class="btn btn-danger"
              >
                <i class="fas fa-stop"></i>
                Durdur
              </button>
            </div>
          </div>
        </div>

        <div class="sidebar-section">
          <h3>Durum</h3>
          <div class="status-cards">
            <div class="status-card">
              <div class="status-icon">
                <i class="fas fa-cogs"></i>
              </div>
              <div class="status-info">
                <div class="status-number">{{ activeProcesses.length }}</div>
                <div class="status-label">Aktif İşlem</div>
              </div>
            </div>
            <div class="status-card">
              <div class="status-icon" :class="{ running: isRunning }">
                <i class="fas fa-power-off"></i>
              </div>
              <div class="status-info">
                <div class="status-number">{{ isRunning ? '1' : '0' }}</div>
                <div class="status-label">Çalışan</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="main-content">
        <!-- Navigation Tabs -->
        <div class="content-header">
          <div class="tab-navigation">
            <button 
              @click="activeTab = 'containers'"
              :class="['nav-tab', { active: activeTab === 'containers' }]"
            >
              <i class="fas fa-cubes"></i>
              Container Manager
            </button>
            <button 
              @click="activeTab = 'logs'"
              :class="['nav-tab', { active: activeTab === 'logs' }]"
            >
              <i class="fas fa-terminal"></i>
              Build Log
            </button>
            <button 
              @click="activeTab = 'generator'"
              :class="['nav-tab', { active: activeTab === 'generator' }]"
            >
              <i class="fas fa-magic"></i>
              AI Generator
            </button>
          </div>
        </div>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Container Manager Tab -->
          <div v-if="activeTab === 'containers'" class="tab-panel">
            <ContainerManager />
          </div>

          <!-- Build Log Tab -->
          <div v-if="activeTab === 'logs'" class="tab-panel log-panel">
            <div class="log-header">
              <h3>Build Log</h3>
              <div class="log-controls">
                <button @click="clearLog" class="btn btn-outline btn-sm">
                  <i class="fas fa-trash"></i>
                  Temizle
                </button>
                <button @click="toggleAutoScroll" class="btn btn-outline btn-sm">
                  <i class="fas" :class="autoScroll ? 'fa-pause' : 'fa-play'"></i>
                  {{ autoScroll ? 'Durdur' : 'Otomatik' }}
                </button>
              </div>
            </div>
            <div class="log-output" ref="logOutput">
              <div 
                v-for="(log, index) in logs" 
                :key="index"
                class="log-line"
                :class="log.type"
              >
                <span class="log-timestamp">{{ formatTime(log.timestamp) }}</span>
                <span class="log-content">{{ log.data }}</span>
              </div>
              <div v-if="logs.length === 0" class="no-logs">
                <i class="fas fa-info-circle"></i>
                <p>Henüz log bulunmuyor. Docker Compose'u başlatın.</p>
              </div>
            </div>
          </div>

          <!-- AI Generator Tab -->
          <div v-if="activeTab === 'generator'" class="tab-panel">
            <ComposeGenerator @compose-started="switchToLogs" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { io } from 'socket.io-client'
import axios from 'axios'
import ContainerManager from '../components/ContainerManager.vue'
import ComposeGenerator from '../components/ComposeGenerator.vue'

export default {
  name: 'Dashboard',
  components: {
    ContainerManager,
    ComposeGenerator
  },
  data() {
    return {
      socket: null,
      composeFile: 'docker-compose.yml',
      projectName: '',
      logs: [],
      activeProcesses: [],
      isRunning: false,
      lastUpdate: 'Henüz güncellenmedi',
      autoScroll: true,
      uploadedFiles: [],
      uploadStatus: null,
      activeTab: 'logs'
    }
  },
  mounted() {
    this.initSocket()
    this.fetchStatus()
    this.fetchFiles()
  },
  beforeUnmount() {
    if (this.socket) {
      this.socket.disconnect()
    }
  },
  methods: {
    initSocket() {
      this.socket = io('http://localhost:3000')
      
      this.socket.on('compose-output', (data) => {
        this.logs.push({
          type: data.type,
          data: data.data,
          timestamp: data.timestamp
        })
        this.lastUpdate = new Date(data.timestamp).toLocaleString('tr-TR')
        this.isRunning = true
        
        if (this.autoScroll) {
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      })
      
      this.socket.on('compose-finished', (data) => {
        this.logs.push({
          type: 'info',
          data: `\n=== Docker Compose tamamlandı (Kod: ${data.code}) ===\n`,
          timestamp: data.timestamp
        })
        this.isRunning = false
        this.lastUpdate = new Date(data.timestamp).toLocaleString('tr-TR')
        
        if (this.autoScroll) {
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      })
      
      this.socket.on('compose-error', (data) => {
        this.logs.push({
          type: 'error',
          data: `\n=== HATA: ${data.error} ===\n`,
          timestamp: data.timestamp
        })
        this.isRunning = false
        this.lastUpdate = new Date(data.timestamp).toLocaleString('tr-TR')
        
        if (this.autoScroll) {
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      })
      
      this.socket.on('status-update', (data) => {
        this.activeProcesses = data.activeProcesses
        this.lastUpdate = new Date(data.timestamp).toLocaleString('tr-TR')
      })
    },
    
    async fetchStatus() {
      try {
        const response = await axios.get('http://localhost:3000/api/status')
        this.activeProcesses = response.data.activeProcesses
        this.isRunning = this.activeProcesses.length > 0
        this.lastUpdate = new Date(response.data.timestamp).toLocaleString('tr-TR')
      } catch (error) {
        console.error('Status fetch error:', error)
      }
    },
    
    async startCompose() {
      try {
        const response = await axios.post('http://localhost:3000/api/start-compose', {
          composeFile: this.composeFile,
          projectName: this.projectName
        })
        
        this.logs.push({
          type: 'info',
          data: `\n=== Docker Compose başlatılıyor: ${this.composeFile} ===\n`,
          timestamp: new Date().toISOString()
        })
        
        this.isRunning = true
        this.lastUpdate = new Date().toLocaleString('tr-TR')
        
        if (this.autoScroll) {
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      } catch (error) {
        console.error('Start compose error:', error)
        this.logs.push({
          type: 'error',
          data: `\n=== HATA: ${error.response?.data?.error || error.message} ===\n`,
          timestamp: new Date().toISOString()
        })
      }
    },
    
    async stopCompose() {
      try {
        await axios.post('http://localhost:3000/api/stop-compose', {
          composeFile: this.composeFile
        })
        
        this.logs.push({
          type: 'info',
          data: `\n=== Docker Compose durduruluyor: ${this.composeFile} ===\n`,
          timestamp: new Date().toISOString()
        })
        
        this.isRunning = false
        this.lastUpdate = new Date().toLocaleString('tr-TR')
        
        if (this.autoScroll) {
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      } catch (error) {
        console.error('Stop compose error:', error)
        this.logs.push({
          type: 'error',
          data: `\n=== HATA: ${error.response?.data?.error || error.message} ===\n`,
          timestamp: new Date().toISOString()
        })
      }
    },
    
    clearLog() {
      this.logs = []
    },
    
    toggleAutoScroll() {
      this.autoScroll = !this.autoScroll
      if (this.autoScroll) {
        this.scrollToBottom()
      }
    },
    
    scrollToBottom() {
      const logOutput = this.$refs.logOutput
      if (logOutput) {
        logOutput.scrollTop = logOutput.scrollHeight
      }
    },
    
    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString('tr-TR')
    },
    
    async fetchFiles() {
      try {
        const response = await axios.get('http://localhost:3000/api/files')
        this.uploadedFiles = response.data.files
      } catch (error) {
        console.error('Files fetch error:', error)
      }
    },
    
    async handleFileUpload(event) {
      const file = event.target.files[0]
      if (!file) return
      
      const formData = new FormData()
      formData.append('composeFile', file)
      
      try {
        this.uploadStatus = { type: 'info', message: 'Dosya yükleniyor...' }
        
        const response = await axios.post('http://localhost:3000/api/upload-compose', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        this.uploadStatus = { type: 'success', message: 'Dosya başarıyla yüklendi!' }
        this.composeFile = file.name
        this.fetchFiles()
        
        setTimeout(() => {
          this.uploadStatus = null
        }, 3000)
        
      } catch (error) {
        this.uploadStatus = { 
          type: 'error', 
          message: error.response?.data?.error || 'Dosya yükleme hatası' 
        }
        
        setTimeout(() => {
          this.uploadStatus = null
        }, 5000)
      }
      
      // Reset file input
      event.target.value = ''
    },
    
    switchToLogs() {
      this.activeTab = 'logs'
    }
  }
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* Header */
.dashboard-header {
  background: #1e293b;
  color: white;
  padding: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.25rem;
  font-weight: 600;
}

.logo i {
  font-size: 1.5rem;
  color: #0ea5e9;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  font-size: 0.875rem;
}

.connection-status.connected i {
  color: #10b981;
}

.connection-status:not(.connected) i {
  color: #ef4444;
}

/* Main Layout */
.main-layout {
  flex: 1;
  display: grid;
  grid-template-columns: 320px 1fr;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* Sidebar */
.sidebar {
  background: white;
  border-right: 1px solid #e2e8f0;
  padding: 2rem 0;
  overflow-y: auto;
}

.sidebar-section {
  padding: 0 2rem;
  margin-bottom: 2rem;
}

.sidebar-section h3 {
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.compose-controls {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.form-input {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.2s;
  background: #f8fafc;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.file-input-group {
  display: flex;
  gap: 0.5rem;
}

.file-input-group .form-input {
  flex: 1;
}

.upload-btn {
  padding: 0.75rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn:hover {
  background: #2563eb;
}

.upload-status {
  font-size: 0.75rem;
  padding: 0.5rem;
  border-radius: 6px;
  font-weight: 500;
}

.upload-status.success {
  background: #dcfce7;
  color: #166534;
}

.upload-status.error {
  background: #fee2e2;
  color: #991b1b;
}

.upload-status.info {
  background: #dbeafe;
  color: #1e40af;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
}

.btn {
  flex: 1;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-outline {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-outline:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.btn-sm {
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
}

/* Status Cards */
.status-cards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.status-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.status-card .status-icon {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.status-card .status-icon.running {
  background: #dcfce7;
  color: #16a34a;
}

.status-info {
  flex: 1;
}

.status-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
}

.status-label {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 0.25rem;
}

/* Main Content */
.main-content {
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.content-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 2rem;
}

.tab-navigation {
  display: flex;
  gap: 0;
}

.nav-tab {
  padding: 1rem 1.5rem;
  border: none;
  background: transparent;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-bottom: 2px solid transparent;
}

.nav-tab:hover {
  color: #374151;
  background: #f8fafc;
}

.nav-tab.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
  background: #f8fafc;
}

.tab-content {
  flex: 1;
  overflow: hidden;
}

.tab-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Log Panel */
.log-panel {
  background: white;
  margin: 2rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.log-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.log-header h3 {
  color: #1e293b;
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.log-controls {
  display: flex;
  gap: 0.5rem;
}

.log-output {
  flex: 1;
  background: #1e293b;
  padding: 1.5rem;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-size: 0.875rem;
  overflow-y: auto;
  max-height: calc(100vh - 200px);
}

.log-line {
  margin-bottom: 0.5rem;
  display: flex;
  gap: 1rem;
}

.log-timestamp {
  color: #94a3b8;
  min-width: 80px;
  flex-shrink: 0;
}

.log-content {
  color: #f1f5f9;
  white-space: pre-wrap;
  word-break: break-word;
}

.log-line.stdout .log-content {
  color: #f1f5f9;
}

.log-line.stderr .log-content {
  color: #fca5a5;
}

.log-line.error .log-content {
  color: #fca5a5;
  font-weight: bold;
}

.log-line.info .log-content {
  color: #93c5fd;
  font-weight: bold;
}

.no-logs {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #94a3b8;
  text-align: center;
}

.no-logs i {
  font-size: 2rem;
  margin-bottom: 1rem;
}

/* Responsive */
@media (max-width: 1024px) {
  .main-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
  
  .sidebar {
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
    padding: 1rem 0;
  }
  
  .sidebar-section {
    padding: 0 1rem;
    margin-bottom: 1rem;
  }
  
  .compose-controls {
    flex-direction: row;
    overflow-x: auto;
    gap: 1rem;
  }
  
  .form-group {
    min-width: 200px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .log-panel {
    margin: 1rem;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 1rem;
  }
  
  .content-header {
    padding: 0 1rem;
  }
  
  .tab-navigation {
    overflow-x: auto;
  }
  
  .nav-tab {
    white-space: nowrap;
    padding: 1rem;
  }
}
</style>
