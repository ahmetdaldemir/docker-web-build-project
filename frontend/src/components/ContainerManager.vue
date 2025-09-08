<template>
  <div class="container-manager">
    <!-- Header Section -->
    <div class="manager-header">
      <div class="header-title">
        <h2><i class="fas fa-cubes"></i> Container Manager</h2>
        <p>Docker container'larınızı yönetin ve izleyin</p>
      </div>
      <div class="header-actions">
        <button @click="refreshContainers" class="btn btn-outline">
          <i class="fas fa-sync-alt"></i>
          Yenile
        </button>
        <button @click="toggleAutoRefresh" class="btn btn-outline">
          <i class="fas" :class="autoRefresh ? 'fa-pause' : 'fa-play'"></i>
          {{ autoRefresh ? 'Durdur' : 'Otomatik' }}
        </button>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon running">
          <i class="fas fa-play-circle"></i>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ runningContainers }}</div>
          <div class="stat-label">Çalışan</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stopped">
          <i class="fas fa-stop-circle"></i>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ stoppedContainers }}</div>
          <div class="stat-label">Durdurulmuş</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="fas fa-cubes"></i>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ containers.length }}</div>
          <div class="stat-label">Toplam</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon projects">
          <i class="fas fa-folder"></i>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ projectCount }}</div>
          <div class="stat-label">Proje</div>
        </div>
      </div>
    </div>

    <!-- Filter and Search -->
    <div class="filter-section">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Container ara..."
          class="search-input"
        >
      </div>
      <div class="filter-tabs">
        <button 
          v-for="tab in filterTabs" 
          :key="tab.value"
          @click="activeFilter = tab.value"
          :class="['filter-tab', { active: activeFilter === tab.value }]"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Container Groups -->
    <div class="container-groups">
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
        </div>
        <p>Container'lar yükleniyor...</p>
      </div>
      
      <div v-else-if="filteredGroups.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-cubes"></i>
        </div>
        <h3>Container bulunamadı</h3>
        <p>Arama kriterlerinizi değiştirmeyi deneyin</p>
      </div>
      
      <div v-else class="groups-container">
        <div 
          v-for="group in filteredGroups" 
          :key="group.name"
          class="project-group"
          :class="{ expanded: expandedGroups.includes(group.name) }"
        >
          <div class="group-header" @click="toggleGroup(group.name)">
            <div class="group-info">
              <div class="group-icon">
                <i class="fas fa-folder"></i>
              </div>
              <div class="group-details">
                <h3>{{ group.name }}</h3>
                <p>{{ group.containers.length }} container • {{ group.runningCount }} çalışıyor</p>
              </div>
            </div>
            <div class="group-actions">
              <div class="group-status">
                <span class="status-indicator" :class="{ running: group.runningCount > 0 }"></span>
                {{ group.runningCount > 0 ? 'Aktif' : 'Pasif' }}
              </div>
              <button class="expand-btn">
                <i class="fas fa-chevron-down"></i>
              </button>
            </div>
          </div>
          
          <div class="group-content">
            <div class="containers-grid">
              <div 
                v-for="container in group.containers" 
                :key="container.id"
                class="container-card"
                :class="{ running: container.isRunning, selected: selectedContainer?.id === container.id }"
                @click="selectContainer(container)"
              >
                <div class="card-header">
                  <div class="container-icon">
                    <i class="fas fa-cube"></i>
                  </div>
                  <div class="container-info">
                    <h4>{{ container.names }}</h4>
                    <p>{{ container.image }}</p>
                  </div>
                  <div class="container-status" :class="container.isRunning ? 'running' : 'stopped'">
                    <i class="fas fa-circle"></i>
                  </div>
                </div>
                
                <div class="card-body">
                  <div class="info-row">
                    <span class="label">ID:</span>
                    <span class="value">{{ container.id }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Ports:</span>
                    <span class="value">{{ container.ports || 'No ports' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Created:</span>
                    <span class="value">{{ formatDate(container.createdAt) }}</span>
                  </div>
                </div>
                
                <div class="card-actions">
                  <button 
                    @click.stop="startContainer(container)"
                    :disabled="container.isRunning"
                    class="action-btn start"
                    title="Başlat"
                  >
                    <i class="fas fa-play"></i>
                  </button>
                  <button 
                    @click.stop="stopContainer(container)"
                    :disabled="!container.isRunning"
                    class="action-btn stop"
                    title="Durdur"
                  >
                    <i class="fas fa-stop"></i>
                  </button>
                  <button 
                    @click.stop="restartContainer(container)"
                    class="action-btn restart"
                    title="Yeniden Başlat"
                  >
                    <i class="fas fa-redo"></i>
                  </button>
                  <button 
                    @click.stop="removeContainer(container)"
                    class="action-btn remove"
                    title="Sil"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Container Details Modal -->
    <div v-if="selectedContainer" class="container-details-modal" @click="closeDetails">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3><i class="fas fa-info-circle"></i> Container Detayları</h3>
          <button @click="closeDetails" class="btn btn-secondary btn-sm">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <!-- Container Info -->
          <div class="details-section">
            <h4>Container Bilgileri</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Ad:</span>
                <span class="value">{{ containerDetails?.container?.name }}</span>
              </div>
              <div class="info-item">
                <span class="label">Image:</span>
                <span class="value">{{ containerDetails?.container?.image }}</span>
              </div>
              <div class="info-item">
                <span class="label">Durum:</span>
                <span class="value">{{ containerDetails?.container?.status }}</span>
              </div>
              <div class="info-item">
                <span class="label">Oluşturulma:</span>
                <span class="value">{{ formatDate(containerDetails?.container?.created) }}</span>
              </div>
            </div>
          </div>

          <!-- Running Processes -->
          <div class="details-section">
            <h4>Çalışan İşlemler</h4>
            <div class="processes-table">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>PID</th>
                    <th>CPU</th>
                    <th>Memory</th>
                    <th>Command</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="process in containerDetails?.processes" :key="process.pid">
                    <td>{{ process.user }}</td>
                    <td>{{ process.pid }}</td>
                    <td>{{ process.cpu }}</td>
                    <td>{{ process.mem }}</td>
                    <td>{{ process.command }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Installed Packages -->
          <div class="details-section">
            <h4>Kurulu Paketler (İlk 20)</h4>
            <div class="packages-list">
              <div v-for="pkg in containerDetails?.packages" :key="pkg" class="package-item">
                {{ pkg }}
              </div>
            </div>
          </div>

          <!-- Container Logs -->
          <div class="details-section">
            <h4>Container Logları</h4>
            <div class="log-controls">
              <button 
                @click="toggleContainerLogs"
                :class="isLogging ? 'btn btn-warning btn-sm' : 'btn btn-success btn-sm'"
              >
                <i class="fas" :class="isLogging ? 'fa-pause' : 'fa-play'"></i>
                {{ isLogging ? 'Logları Durdur' : 'Logları Başlat' }}
              </button>
              <button @click="clearContainerLogs" class="btn btn-secondary btn-sm">
                <i class="fas fa-trash"></i>
                Temizle
              </button>
            </div>
            <div class="container-logs" ref="containerLogs">
              <div 
                v-for="(log, index) in containerLogs" 
                :key="index"
                class="log-line"
                :class="log.type"
              >
                <span class="log-timestamp">{{ formatTime(log.timestamp) }}</span>
                <span class="log-content">{{ log.data }}</span>
              </div>
              <div v-if="containerLogs.length === 0" class="no-logs">
                <i class="fas fa-info-circle"></i>
                <p>Henüz log bulunmuyor</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'ContainerManager',
  data() {
    return {
      containers: [],
      selectedContainer: null,
      containerDetails: null,
      containerLogs: [],
      loading: false,
      autoRefresh: false,
      refreshInterval: null,
      isLogging: false,
      searchQuery: '',
      activeFilter: 'all',
      expandedGroups: [],
      filterTabs: [
        { value: 'all', label: 'Tümü', icon: 'fas fa-th' },
        { value: 'running', label: 'Çalışan', icon: 'fas fa-play' },
        { value: 'stopped', label: 'Durdurulmuş', icon: 'fas fa-stop' }
      ]
    }
  },
  mounted() {
    this.fetchContainers()
    this.initSocket()
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval)
    }
    if (this.isLogging && this.selectedContainer) {
      this.stopContainerLogs()
    }
  },
  methods: {
    initSocket() {
      this.socket = this.$parent.socket || this.$root.socket
      
      if (this.socket) {
        this.socket.on('container-log', (data) => {
          if (this.selectedContainer && data.containerId === this.selectedContainer.id) {
            this.containerLogs.push({
              type: data.type,
              data: data.data,
              timestamp: data.timestamp
            })
            this.$nextTick(() => {
              this.scrollToBottom()
            })
          }
        })
        
        this.socket.on('container-action', (data) => {
          this.fetchContainers()
        })
      }
    },
    
    async fetchContainers() {
      this.loading = true
      try {
        const response = await axios.get('http://localhost:3000/api/containers')
        this.containers = response.data.containers
      } catch (error) {
        console.error('Containers fetch error:', error)
      } finally {
        this.loading = false
      }
    },
    
    async selectContainer(container) {
      this.selectedContainer = container
      this.containerLogs = []
      
      try {
        const response = await axios.get(`http://localhost:3000/api/containers/${container.id}`)
        this.containerDetails = response.data
      } catch (error) {
        console.error('Container details fetch error:', error)
      }
    },
    
    closeDetails() {
      if (this.isLogging) {
        this.stopContainerLogs()
      }
      this.selectedContainer = null
      this.containerDetails = null
      this.containerLogs = []
    },
    
    async startContainer(container) {
      try {
        await axios.post(`http://localhost:3000/api/containers/${container.id}/start`)
        this.fetchContainers()
      } catch (error) {
        console.error('Start container error:', error)
      }
    },
    
    async stopContainer(container) {
      try {
        await axios.post(`http://localhost:3000/api/containers/${container.id}/stop`)
        this.fetchContainers()
      } catch (error) {
        console.error('Stop container error:', error)
      }
    },
    
    async restartContainer(container) {
      try {
        await axios.post(`http://localhost:3000/api/containers/${container.id}/restart`)
        this.fetchContainers()
      } catch (error) {
        console.error('Restart container error:', error)
      }
    },
    
    async removeContainer(container) {
      if (confirm(`"${container.names}" container'ını silmek istediğinizden emin misiniz?`)) {
        try {
          await axios.post(`http://localhost:3000/api/containers/${container.id}/remove`)
          this.fetchContainers()
          if (this.selectedContainer?.id === container.id) {
            this.closeDetails()
          }
        } catch (error) {
          console.error('Remove container error:', error)
        }
      }
    },
    
    async toggleContainerLogs() {
      if (this.isLogging) {
        await this.stopContainerLogs()
      } else {
        await this.startContainerLogs()
      }
    },
    
    async startContainerLogs() {
      if (!this.selectedContainer) return
      
      try {
        await axios.post(`http://localhost:3000/api/containers/${this.selectedContainer.id}/logs/start`)
        this.isLogging = true
      } catch (error) {
        console.error('Start logs error:', error)
      }
    },
    
    async stopContainerLogs() {
      if (!this.selectedContainer) return
      
      try {
        await axios.post(`http://localhost:3000/api/containers/${this.selectedContainer.id}/logs/stop`)
        this.isLogging = false
      } catch (error) {
        console.error('Stop logs error:', error)
      }
    },
    
    clearContainerLogs() {
      this.containerLogs = []
    },
    
    refreshContainers() {
      this.fetchContainers()
    },
    
    toggleAutoRefresh() {
      this.autoRefresh = !this.autoRefresh
      
      if (this.autoRefresh) {
        this.refreshInterval = setInterval(() => {
          this.fetchContainers()
        }, 5000)
      } else {
        if (this.refreshInterval) {
          clearInterval(this.refreshInterval)
          this.refreshInterval = null
        }
      }
    },
    
    scrollToBottom() {
      const logContainer = this.$refs.containerLogs
      if (logContainer) {
        logContainer.scrollTop = logContainer.scrollHeight
      }
    },
    
    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString('tr-TR')
    },
    
    formatDate(timestamp) {
      return new Date(timestamp).toLocaleString('tr-TR')
    },
    
    toggleGroup(groupName) {
      const index = this.expandedGroups.indexOf(groupName)
      if (index > -1) {
        this.expandedGroups.splice(index, 1)
      } else {
        this.expandedGroups.push(groupName)
      }
    }
  },
  computed: {
    runningContainers() {
      return this.containers.filter(c => c.isRunning).length
    },
    
    stoppedContainers() {
      return this.containers.filter(c => !c.isRunning).length
    },
    
    projectCount() {
      const projects = new Set()
      this.containers.forEach(container => {
        const nameParts = container.names.split('_')
        if (nameParts.length > 1) {
          projects.add(nameParts[0])
        }
      })
      return projects.size
    },
    
    filteredContainers() {
      let filtered = this.containers
      
      // Apply search filter
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(container => 
          container.names.toLowerCase().includes(query) ||
          container.image.toLowerCase().includes(query) ||
          container.id.toLowerCase().includes(query)
        )
      }
      
      // Apply status filter
      if (this.activeFilter === 'running') {
        filtered = filtered.filter(c => c.isRunning)
      } else if (this.activeFilter === 'stopped') {
        filtered = filtered.filter(c => !c.isRunning)
      }
      
      return filtered
    },
    
    filteredGroups() {
      const groups = {}
      
      this.filteredContainers.forEach(container => {
        // Extract project name from container name
        const nameParts = container.names.split('_')
        const projectName = nameParts.length > 1 ? nameParts[0] : 'Diğer'
        
        if (!groups[projectName]) {
          groups[projectName] = {
            name: projectName,
            containers: [],
            runningCount: 0
          }
        }
        
        groups[projectName].containers.push(container)
        if (container.isRunning) {
          groups[projectName].runningCount++
        }
      })
      
      // Convert to array and sort by name
      return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name))
    }
  }
}
</script>

<style scoped>
.container-manager {
  background: #f8fafc;
  min-height: 100vh;
  padding: 0;
  display: flex;
  flex-direction: column;
}

/* Header Section */
.manager-header {
  background: white;
  padding: 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title h2 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
  font-size: 1.75rem;
  font-weight: 700;
}

.header-title p {
  color: #64748b;
  margin: 0;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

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
}

.btn-outline {
  background: white;
  color: #475569;
  border: 1px solid #d1d5db;
}

.btn-outline:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Statistics Cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  padding: 2rem;
  background: white;
  border-bottom: 1px solid #e2e8f0;
}

.stat-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.2s;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.stat-icon.running {
  background: #dcfce7;
  color: #16a34a;
}

.stat-icon.stopped {
  background: #fee2e2;
  color: #dc2626;
}

.stat-icon.total {
  background: #dbeafe;
  color: #2563eb;
}

.stat-icon.projects {
  background: #f3e8ff;
  color: #9333ea;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #64748b;
  margin-top: 0.25rem;
}

/* Filter Section */
.filter-section {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-box i {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  background: #f8fafc;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-tabs {
  display: flex;
  gap: 0.5rem;
}

.filter-tab {
  padding: 0.75rem 1.5rem;
  border: 1px solid #d1d5db;
  background: white;
  color: #64748b;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-tab:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.filter-tab.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* Container Groups */
.container-groups {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.loading-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  text-align: center;
}

.loading-spinner {
  font-size: 2rem;
  color: #3b82f6;
  margin-bottom: 1rem;
}

.empty-icon {
  font-size: 4rem;
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #374151;
  margin: 0 0 0.5rem 0;
}

.empty-state p {
  color: #6b7280;
  margin: 0;
}

.groups-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.project-group {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s;
}

.project-group:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.group-header {
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s;
}

.group-header:hover {
  background: #f8fafc;
}

.group-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.group-icon {
  width: 48px;
  height: 48px;
  background: #f1f5f9;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 1.25rem;
}

.group-details h3 {
  color: #1e293b;
  margin: 0 0 0.25rem 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.group-details p {
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
}

.group-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.group-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #64748b;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #cbd5e1;
}

.status-indicator.running {
  background: #10b981;
}

.expand-btn {
  background: none;
  border: none;
  color: #64748b;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.expand-btn:hover {
  color: #374151;
}

.project-group.expanded .expand-btn {
  transform: rotate(180deg);
}

.group-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.project-group.expanded .group-content {
  max-height: 1000px;
}

.containers-grid {
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
  border-top: 1px solid #f1f5f9;
}

.container-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.container-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
  transform: translateY(-2px);
}

.container-card.running {
  border-color: #10b981;
  background: #f0fdf4;
}

.container-card.selected {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.container-icon {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.container-info {
  flex: 1;
}

.container-info h4 {
  color: #1e293b;
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
  font-weight: 600;
}

.container-info p {
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
}

.container-status {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #cbd5e1;
}

.container-status.running {
  background: #10b981;
}

.card-body {
  margin-bottom: 1.5rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.info-row .label {
  color: #64748b;
  font-weight: 500;
}

.info-row .value {
  color: #374151;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.start {
  background: #dcfce7;
  color: #16a34a;
}

.action-btn.start:hover:not(:disabled) {
  background: #bbf7d0;
}

.action-btn.stop {
  background: #fee2e2;
  color: #dc2626;
}

.action-btn.stop:hover:not(:disabled) {
  background: #fecaca;
}

.action-btn.restart {
  background: #dbeafe;
  color: #2563eb;
}

.action-btn.restart:hover {
  background: #bfdbfe;
}

.action-btn.remove {
  background: #fee2e2;
  color: #dc2626;
}

.action-btn.remove:hover {
  background: #fecaca;
}

/* Modal Styles */
.container-details-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  width: 1000px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: #374151;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
}

.details-section {
  margin-bottom: 2rem;
}

.details-section h4 {
  color: #374151;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.processes-table {
  overflow-x: auto;
}

.processes-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.processes-table th,
.processes-table td {
  padding: 0.5rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.processes-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.packages-list {
  max-height: 200px;
  overflow-y: auto;
  background: #f9fafb;
  border-radius: 6px;
  padding: 1rem;
}

.package-item {
  padding: 0.25rem 0;
  font-family: monospace;
  font-size: 0.8rem;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}

.package-item:last-child {
  border-bottom: none;
}

.log-controls {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.container-logs {
  background: #1f2937;
  border-radius: 8px;
  padding: 1rem;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  max-height: 300px;
  overflow-y: auto;
}

.log-line {
  margin-bottom: 0.25rem;
  display: flex;
  gap: 1rem;
}

.log-timestamp {
  color: #9ca3af;
  min-width: 80px;
  flex-shrink: 0;
}

.log-content {
  color: #f9fafb;
  white-space: pre-wrap;
  word-break: break-word;
}

.log-line.stdout .log-content {
  color: #f9fafb;
}

.log-line.stderr .log-content {
  color: #fca5a5;
}

.no-logs {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #9ca3af;
  text-align: center;
}

.no-logs i {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}
</style>
