<template>
  <div class="compose-generator">
    <div class="generator-header">
      <h3><i class="fas fa-magic"></i> AI Compose Generator</h3>
      <p>İstediğiniz özellikleri yazın, AI size Docker Compose dosyası oluştursun!</p>
    </div>

    <div class="generator-form">
      <div class="form-group">
        <label>Proje Adı:</label>
        <input 
          v-model="projectName" 
          type="text" 
          placeholder="my-awesome-project"
          class="form-input"
        >
      </div>

      <div class="form-group">
        <label>İstediğiniz Özellikler:</label>
        <textarea 
          v-model="requirements" 
          placeholder="Örnek: PHP 8.1 web server, MySQL veritabanı, Redis cache, Nginx reverse proxy, SSL sertifikası..."
          class="form-textarea"
          rows="4"
        ></textarea>
      </div>

      <div class="form-group">
        <label>Port Ayarları:</label>
        <input 
          v-model="ports" 
          type="text" 
          placeholder="80:80, 3306:3306, 6379:6379"
          class="form-input"
        >
      </div>

      <div class="form-group">
        <label>Volume Ayarları:</label>
        <input 
          v-model="volumes" 
          type="text" 
          placeholder="./app:/var/www/html, ./data:/var/lib/mysql"
          class="form-input"
        >
      </div>

      <div class="form-group">
        <label>Environment Variables:</label>
        <input 
          v-model="environment" 
          type="text" 
          placeholder="MYSQL_ROOT_PASSWORD=secret, REDIS_PASSWORD=redis123"
          class="form-input"
        >
      </div>

      <div class="button-group">
        <button 
          @click="generateCompose" 
          :disabled="isGenerating"
          class="btn btn-primary"
        >
          <i class="fas fa-magic"></i>
          {{ isGenerating ? 'Oluşturuluyor...' : 'AI ile Oluştur' }}
        </button>
        <button 
          @click="clearForm" 
          class="btn btn-secondary"
        >
          <i class="fas fa-trash"></i>
          Temizle
        </button>
      </div>
    </div>

    <!-- Generated Compose File -->
    <div v-if="generatedCompose" class="generated-compose">
      <div class="compose-header">
        <h4><i class="fas fa-file-code"></i> Oluşturulan Docker Compose</h4>
        <div class="compose-actions">
          <button @click="downloadCompose" class="btn btn-success btn-sm">
            <i class="fas fa-download"></i>
            İndir
          </button>
          <button @click="saveAndRun" class="btn btn-primary btn-sm">
            <i class="fas fa-play"></i>
            Kaydet ve Çalıştır
          </button>
        </div>
      </div>
      
      <div class="compose-content">
        <pre><code>{{ generatedCompose }}</code></pre>
      </div>
    </div>

    <!-- Status Messages -->
    <div v-if="statusMessage" class="status-message" :class="statusMessage.type">
      <i class="fas" :class="statusMessage.icon"></i>
      {{ statusMessage.text }}
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'ComposeGenerator',
  data() {
    return {
      projectName: '',
      requirements: '',
      ports: '',
      volumes: '',
      environment: '',
      generatedCompose: '',
      isGenerating: false,
      statusMessage: null
    }
  },
  methods: {
    async generateCompose() {
      if (!this.requirements.trim()) {
        this.showStatus('error', 'Lütfen en az bir özellik belirtin!', 'fa-exclamation-triangle')
        return
      }

      this.isGenerating = true
      this.statusMessage = null

      try {
        const response = await axios.post('http://localhost:3000/api/generate-compose', {
          projectName: this.projectName || 'generated-project',
          requirements: this.requirements,
          ports: this.ports,
          volumes: this.volumes,
          environment: this.environment
        })

        this.generatedCompose = response.data.composeContent
        this.showStatus('success', 'Docker Compose dosyası başarıyla oluşturuldu!', 'fa-check-circle')
        
      } catch (error) {
        console.error('Generate compose error:', error)
        this.showStatus('error', 'Docker Compose oluşturulurken hata oluştu: ' + (error.response?.data?.error || error.message), 'fa-exclamation-triangle')
      } finally {
        this.isGenerating = false
      }
    },

    downloadCompose() {
      if (!this.generatedCompose) return

      const blob = new Blob([this.generatedCompose], { type: 'text/yaml' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'docker-compose.yml'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      this.showStatus('success', 'Docker Compose dosyası indirildi!', 'fa-download')
    },

    async saveAndRun() {
      if (!this.generatedCompose) return

      try {
        // Save the compose file
        const formData = new FormData()
        const blob = new Blob([this.generatedCompose], { type: 'text/yaml' })
        formData.append('composeFile', blob, 'docker-compose.yml')

        await axios.post('http://localhost:3000/api/upload-compose', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        // Start the compose
        await axios.post('http://localhost:3000/api/start-compose', {
          composeFile: 'docker-compose.yml',
          projectName: this.projectName || 'generated-project'
        })

        this.showStatus('success', 'Docker Compose kaydedildi ve başlatıldı!', 'fa-play')
        
        // Emit event to parent to switch to logs tab
        this.$emit('compose-started')

      } catch (error) {
        console.error('Save and run error:', error)
        this.showStatus('error', 'Kaydetme veya çalıştırma hatası: ' + (error.response?.data?.error || error.message), 'fa-exclamation-triangle')
      }
    },

    clearForm() {
      this.projectName = ''
      this.requirements = ''
      this.ports = ''
      this.volumes = ''
      this.environment = ''
      this.generatedCompose = ''
      this.statusMessage = null
    },

    showStatus(type, text, icon) {
      this.statusMessage = { type, text, icon }
      setTimeout(() => {
        this.statusMessage = null
      }, 5000)
    }
  }
}
</script>

<style scoped>
.compose-generator {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.generator-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.generator-header h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #374151;
  margin: 0 0 0.5rem 0;
}

.generator-header p {
  color: #6b7280;
  margin: 0;
  font-size: 0.9rem;
}

.generator-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input, .form-textarea {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: border-color 0.2s;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.button-group {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5a67d8;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
}

.btn-success {
  background: #10b981;
  color: white;
}

.btn-success:hover {
  background: #059669;
}

.btn-sm {
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
}

.generated-compose {
  margin-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
  padding-top: 1.5rem;
}

.compose-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.compose-header h4 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #374151;
  margin: 0;
}

.compose-actions {
  display: flex;
  gap: 0.5rem;
}

.compose-content {
  background: #1f2937;
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}

.compose-content pre {
  margin: 0;
  color: #f9fafb;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.4;
}

.status-message {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.status-message.success {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.status-message.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.status-message.info {
  background: #dbeafe;
  color: #1e40af;
  border: 1px solid #93c5fd;
}
</style>
