<template>
  <div class="dashboard">
    <!-- Top Header -->
    <div class="top-header">
      <div class="header-left">
        <div class="logo">
          <i class="fab fa-docker"></i>
          <span>hub</span>
        </div>
        <nav class="main-nav">
          <a href="#" class="nav-link">Explore</a>
          <a href="#" class="nav-link active">My Hub</a>
        </nav>
      </div>
      
      <div class="header-center">
        <div class="search-container">
          <input type="text" placeholder="Search Docker Hub" class="search-input">
          <i class="fas fa-search search-icon"></i>
        </div>
      </div>
      
      <div class="header-right">
        <button class="header-btn">
          <span>CtrlK</span>
        </button>
        <button class="header-btn">
          <i class="fas fa-question-circle"></i>
        </button>
        <button class="header-btn">
          <i class="fas fa-bell"></i>
        </button>
        <button class="header-btn">
          <i class="fas fa-moon"></i>
        </button>
        <button class="header-btn">
          <i class="fas fa-th"></i>
        </button>
        <div class="user-menu">
          <img :src="user.avatar" :alt="user.username" class="user-avatar">
          <div class="user-dropdown">
            <div class="user-info">
              <div class="user-name">{{ user.username }}</div>
              <div class="user-plan">Docker Personal</div>
            </div>
            <div class="dropdown-menu">
              <a href="#" @click="goToSettings">
                <i class="fas fa-user"></i>
                Profil
              </a>
              <a href="#" @click="goToSettings">
                <i class="fas fa-cog"></i>
                Ayarlar
              </a>
              <hr>
              <a href="#" @click="logout">
                <i class="fas fa-sign-out-alt"></i>
                Çıkış Yap
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Layout -->
    <div class="main-layout">
      <!-- Left Sidebar -->
      <div class="left-sidebar">
        <div class="sidebar-header">
          <div class="user-section">
            <i class="fab fa-docker"></i>
            <div class="user-details">
              <div class="username">{{ user.username }}</div>
              <div class="user-type">Docker Personal</div>
            </div>
            <i class="fas fa-chevron-down"></i>
          </div>
        </div>
        
        <nav class="sidebar-nav">
          <div class="nav-section">
            <a href="#" class="nav-item active" @click="activeTab = 'containers'">
              <i class="fas fa-cubes"></i>
              <span>Repositories</span>
            </a>
            <a href="#" class="nav-item" @click="activeTab = 'collaborations'">
              <i class="fas fa-users"></i>
              <span>Collaborations</span>
            </a>
            <a href="#" class="nav-item" @click="goToSettings">
              <i class="fas fa-cog"></i>
              <span>Settings</span>
              <i class="fas fa-chevron-down"></i>
            </a>
            <a href="#" class="nav-item">
              <i class="fas fa-credit-card"></i>
              <span>Billing</span>
            </a>
            <a href="#" class="nav-item">
              <i class="fas fa-chart-bar"></i>
              <span>Usage</span>
              <i class="fas fa-chevron-down"></i>
            </a>
          </div>
        </nav>
      </div>

      <!-- Main Content -->
      <div class="main-content">
        <!-- Content Header -->
        <div class="content-header">
          <div class="content-title">
            <h1>Repositories</h1>
            <p>All repositories within the {{ user.username }} namespace.</p>
          </div>
          <div class="content-actions">
            <button class="btn btn-primary" @click="activeTab = 'generator'">
              <i class="fas fa-plus"></i>
              Create a repository
            </button>
          </div>
        </div>

        <!-- Search and Filter -->
        <div class="search-filter-bar">
          <div class="search-box">
            <input 
              type="text" 
              placeholder="Search by repository name" 
              v-model="searchQuery"
              class="search-input"
            >
            <i class="fas fa-search"></i>
          </div>
          <div class="filter-dropdown">
            <select v-model="selectedFilter" class="filter-select">
              <option value="all">All content</option>
              <option value="running">Running</option>
              <option value="stopped">Stopped</option>
            </select>
          </div>
        </div>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Repositories Tab (Container Manager) -->
          <div v-if="activeTab === 'containers'" class="tab-panel">
            <ContainerManager />
          </div>

          <!-- Build Log Tab -->
          <div v-if="activeTab === 'logs'" class="tab-panel">
            <div class="log-container">
              <div class="log-header">
                <h3>Build Log</h3>
                <div class="log-controls">
                  <button @click="clearLog" class="btn btn-outline btn-sm">
                    <i class="fas fa-trash"></i>
                    Clear
                  </button>
                  <button @click="toggleAutoScroll" class="btn btn-outline btn-sm">
                    <i class="fas" :class="autoScroll ? 'fa-pause' : 'fa-play'"></i>
                    {{ autoScroll ? 'Pause' : 'Auto' }}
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
                  <p>No logs available. Start Docker Compose.</p>
                </div>
              </div>
            </div>
          </div>

          <!-- AI Generator Tab -->
          <div v-if="activeTab === 'generator'" class="tab-panel">
            <ComposeGenerator @compose-started="switchToLogs" />
          </div>

          <!-- Collaborations Tab -->
          <div v-if="activeTab === 'collaborations'" class="tab-panel">
            <div class="empty-state">
              <i class="fas fa-users"></i>
              <h3>Collaborations</h3>
              <p>Manage your team collaborations and shared repositories.</p>
              <button class="btn btn-primary">
                <i class="fas fa-plus"></i>
                Invite Team Members
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Docker Compose Controls (Floating) -->
    <div class="floating-controls">
      <div class="controls-header">
        <h4>Docker Compose</h4>
        <button @click="showComposeControls = !showComposeControls" class="toggle-btn">
          <i class="fas" :class="showComposeControls ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </button>
      </div>
      
      <div v-if="showComposeControls" class="controls-content">
        <div class="form-group">
          <label>Compose File</label>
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
        </div>
        
        <div class="form-group">
          <label>Project Name</label>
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
            class="btn btn-primary btn-sm"
          >
            <i class="fas fa-play"></i>
            Start
          </button>
          <button 
            @click="stopCompose" 
            :disabled="!isRunning"
            class="btn btn-danger btn-sm"
          >
            <i class="fas fa-stop"></i>
            Stop
          </button>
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
      activeTab: 'containers',
      searchQuery: '',
      selectedFilter: 'all',
      showComposeControls: false,
      user: {
        username: 'ahmetdaldemir',
        email: 'ahmet@example.com',
        avatar: 'https://ui-avatars.com/api/?name=ahmetdaldemir&background=3b82f6&color=fff'
      }
    }
  },
  mounted() {
    this.initSocket()
    this.fetchStatus()
    this.fetchFiles()
    this.loadUser()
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
    },
    
    goToSettings() {
      this.$router.push('/settings')
    },
    
    logout() {
      localStorage.removeItem('user')
      this.$router.push('/login')
    },
    
    loadUser() {
      const userData = localStorage.getItem('user')
      if (userData) {
        this.user = JSON.parse(userData)
      }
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

/* Top Header */
.top-header {
  background: #0ea5e9;
  color: white;
  padding: 0 2rem;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
}

.logo i {
  font-size: 1.75rem;
  color: white;
}

.main-nav {
  display: flex;
  gap: 1rem;
}

.nav-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  transition: all 0.2s;
  font-weight: 500;
}

.nav-link:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  color: white;
  background: rgba(255, 255, 255, 0.2);
}

.header-center {
  flex: 1;
  max-width: 500px;
  margin: 0 2rem;
}

.search-container {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  color: #1e293b;
  font-size: 0.875rem;
}

.search-input::placeholder {
  color: #64748b;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  font-size: 0.875rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.header-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.user-menu {
  position: relative;
  margin-left: 1rem;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.2s;
}

.user-avatar:hover {
  border-color: rgba(255, 255, 255, 0.6);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  z-index: 1000;
  display: none;
}

.user-menu:hover .user-dropdown {
  display: block;
}

.user-info {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.user-name {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.user-plan {
  font-size: 0.875rem;
  color: #64748b;
}

.dropdown-menu {
  padding: 0.5rem 0;
}

.dropdown-menu a {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #374151;
  text-decoration: none;
  transition: background-color 0.2s;
}

.dropdown-menu a:hover {
  background: #f8fafc;
}

.dropdown-menu hr {
  margin: 0.5rem 0;
  border: none;
  border-top: 1px solid #e5e7eb;
}

/* Main Layout */
.main-layout {
  flex: 1;
  display: grid;
  grid-template-columns: 250px 1fr;
  min-height: calc(100vh - 64px);
}

/* Left Sidebar */
.left-sidebar {
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.user-section:hover {
  background: #f8fafc;
}

.user-section i:first-child {
  font-size: 1.5rem;
  color: #0ea5e9;
}

.user-details {
  flex: 1;
}

.username {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.875rem;
}

.user-type {
  font-size: 0.75rem;
  color: #64748b;
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
}

.nav-section {
  display: flex;
  flex-direction: column;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: #64748b;
  text-decoration: none;
  transition: all 0.2s;
  font-size: 0.875rem;
  font-weight: 500;
}

.nav-item:hover {
  background: #f8fafc;
  color: #374151;
}

.nav-item.active {
  background: #dbeafe;
  color: #1e40af;
  border-right: 3px solid #3b82f6;
}

.nav-item i:first-child {
  width: 16px;
  text-align: center;
}

.nav-item i:last-child {
  margin-left: auto;
  font-size: 0.75rem;
}

/* Main Content */
.main-content {
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

.content-header {
  background: white;
  padding: 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.content-title h1 {
  color: #1e293b;
  margin: 0 0 0.5rem 0;
  font-size: 1.875rem;
  font-weight: 700;
}

.content-title p {
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
}

.content-actions {
  display: flex;
  gap: 1rem;
}

.search-filter-bar {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-box .search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.875rem;
}

.search-box .search-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-box i {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  font-size: 0.875rem;
}

.filter-dropdown {
  min-width: 150px;
}

.filter-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.875rem;
}

.filter-select:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
}

.tab-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.tab-panel {
  height: 100%;
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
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

/* Log Container */
.log-container {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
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

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  text-align: center;
  color: #64748b;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #94a3b8;
}

.empty-state h3 {
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.empty-state p {
  margin-bottom: 2rem;
}

/* Floating Controls */
.floating-controls {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  min-width: 300px;
  z-index: 1000;
}

.controls-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.controls-header h4 {
  color: #1e293b;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.toggle-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s;
}

.toggle-btn:hover {
  background: #f8fafc;
  color: #374151;
}

.controls-content {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #374151;
  font-weight: 500;
  font-size: 0.875rem;
}

.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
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

.action-buttons {
  display: flex;
  gap: 0.75rem;
}

/* Responsive */
@media (max-width: 1024px) {
  .main-layout {
    grid-template-columns: 1fr;
  }
  
  .left-sidebar {
    display: none;
  }
  
  .header-center {
    display: none;
  }
  
  .floating-controls {
    bottom: 1rem;
    right: 1rem;
    left: 1rem;
    min-width: auto;
  }
}

@media (max-width: 768px) {
  .top-header {
    padding: 0 1rem;
  }
  
  .content-header {
    padding: 1rem;
    flex-direction: column;
    gap: 1rem;
  }
  
  .search-filter-bar {
    padding: 1rem;
    flex-direction: column;
    align-items: stretch;
  }
  
  .tab-content {
    padding: 1rem;
  }
}
</style>
