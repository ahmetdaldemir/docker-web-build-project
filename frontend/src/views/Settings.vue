<template>
  <div class="settings-page">
    <div class="page-header">
      <h1>Ayarlar</h1>
      <p>Hesap ve uygulama ayarlarınızı yönetin</p>
    </div>

    <div class="settings-content">
      <div class="settings-nav">
        <div class="nav-section">
          <h3>Hesap</h3>
          <nav class="nav-list">
            <a href="#profile" :class="{ active: activeTab === 'profile' }" @click="activeTab = 'profile'">
              <i class="fas fa-user"></i>
              Profil Bilgileri
            </a>
            <a href="#security" :class="{ active: activeTab === 'security' }" @click="activeTab = 'security'">
              <i class="fas fa-shield-alt"></i>
              Güvenlik
            </a>
            <a href="#notifications" :class="{ active: activeTab === 'notifications' }" @click="activeTab = 'notifications'">
              <i class="fas fa-bell"></i>
              Bildirimler
            </a>
          </nav>
        </div>

        <div class="nav-section">
          <h3>Uygulama</h3>
          <nav class="nav-list">
            <a href="#docker" :class="{ active: activeTab === 'docker' }" @click="activeTab = 'docker'">
              <i class="fab fa-docker"></i>
              Docker Ayarları
            </a>
            <a href="#theme" :class="{ active: activeTab === 'theme' }" @click="activeTab = 'theme'">
              <i class="fas fa-palette"></i>
              Tema
            </a>
            <a href="#advanced" :class="{ active: activeTab === 'advanced' }" @click="activeTab = 'advanced'">
              <i class="fas fa-cogs"></i>
              Gelişmiş
            </a>
          </nav>
        </div>
      </div>

      <div class="settings-panel">
        <!-- Profile Tab -->
        <div v-if="activeTab === 'profile'" class="tab-content">
          <div class="tab-header">
            <h2>Profil Bilgileri</h2>
            <p>Kişisel bilgilerinizi güncelleyin</p>
          </div>

          <div class="profile-section">
            <div class="avatar-section">
              <div class="avatar">
                <img :src="user.avatar" :alt="user.username">
                <button class="change-avatar-btn">
                  <i class="fas fa-camera"></i>
                </button>
              </div>
              <div class="avatar-info">
                <h3>{{ user.username }}</h3>
                <p>{{ user.email }}</p>
              </div>
            </div>

            <form @submit.prevent="updateProfile" class="profile-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Kullanıcı Adı</label>
                  <input v-model="profileForm.username" type="text" required>
                </div>
                <div class="form-group">
                  <label>E-posta</label>
                  <input v-model="profileForm.email" type="email" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Ad</label>
                  <input v-model="profileForm.firstName" type="text">
                </div>
                <div class="form-group">
                  <label>Soyad</label>
                  <input v-model="profileForm.lastName" type="text">
                </div>
              </div>

              <div class="form-group">
                <label>Hakkında</label>
                <textarea v-model="profileForm.bio" rows="3" placeholder="Kendiniz hakkında kısa bir açıklama..."></textarea>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn btn-primary">
                  <i class="fas fa-save"></i>
                  Değişiklikleri Kaydet
                </button>
                <button type="button" class="btn btn-outline" @click="resetProfile">
                  Sıfırla
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Security Tab -->
        <div v-if="activeTab === 'security'" class="tab-content">
          <div class="tab-header">
            <h2>Güvenlik</h2>
            <p>Hesap güvenliğinizi yönetin</p>
          </div>

          <div class="security-sections">
            <div class="security-section">
              <h3>Şifre Değiştir</h3>
              <form @submit.prevent="changePassword" class="security-form">
                <div class="form-group">
                  <label>Mevcut Şifre</label>
                  <input v-model="passwordForm.current" type="password" required>
                </div>
                <div class="form-group">
                  <label>Yeni Şifre</label>
                  <input v-model="passwordForm.new" type="password" required>
                </div>
                <div class="form-group">
                  <label>Yeni Şifre Tekrar</label>
                  <input v-model="passwordForm.confirm" type="password" required>
                </div>
                <button type="submit" class="btn btn-primary">
                  <i class="fas fa-key"></i>
                  Şifreyi Güncelle
                </button>
              </form>
            </div>

            <div class="security-section">
              <h3>İki Faktörlü Doğrulama</h3>
              <div class="two-factor">
                <div class="two-factor-info">
                  <i class="fas fa-shield-alt"></i>
                  <div>
                    <h4>2FA Aktif Değil</h4>
                    <p>Hesabınızı daha güvenli hale getirmek için iki faktörlü doğrulamayı etkinleştirin.</p>
                  </div>
                </div>
                <button class="btn btn-outline">
                  <i class="fas fa-qrcode"></i>
                  Etkinleştir
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Docker Settings Tab -->
        <div v-if="activeTab === 'docker'" class="tab-content">
          <div class="tab-header">
            <h2>Docker Ayarları</h2>
            <p>Docker konfigürasyonunuzu yönetin</p>
          </div>

          <div class="docker-sections">
            <div class="docker-section">
              <h3>Docker Daemon</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>Docker Socket</h4>
                  <p>Docker daemon'a bağlantı yolu</p>
                </div>
                <input v-model="dockerSettings.socket" type="text" class="setting-input">
              </div>
              
              <div class="setting-item">
                <div class="setting-info">
                  <h4>Varsayılan Compose Dosyası</h4>
                  <p>Otomatik olarak yüklenecek compose dosyası</p>
                </div>
                <input v-model="dockerSettings.defaultCompose" type="text" class="setting-input">
              </div>
            </div>

            <div class="docker-section">
              <h3>Container Ayarları</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>Otomatik Container Listesi</h4>
                  <p>Sayfa yüklendiğinde container'ları otomatik listele</p>
                </div>
                <label class="toggle">
                  <input v-model="dockerSettings.autoList" type="checkbox">
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <h4>Log Takip Süresi</h4>
                  <p>Container log'larını ne kadar süre takip et</p>
                </div>
                <select v-model="dockerSettings.logDuration" class="setting-select">
                  <option value="1">1 dakika</option>
                  <option value="5">5 dakika</option>
                  <option value="15">15 dakika</option>
                  <option value="30">30 dakika</option>
                  <option value="0">Sınırsız</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Theme Tab -->
        <div v-if="activeTab === 'theme'" class="tab-content">
          <div class="tab-header">
            <h2>Tema Ayarları</h2>
            <p>Uygulamanın görünümünü özelleştirin</p>
          </div>

          <div class="theme-sections">
            <div class="theme-section">
              <h3>Renk Teması</h3>
              <div class="theme-options">
                <div 
                  v-for="theme in themes" 
                  :key="theme.id"
                  class="theme-option"
                  :class="{ active: selectedTheme === theme.id }"
                  @click="selectedTheme = theme.id"
                >
                  <div class="theme-preview" :style="{ background: theme.primary }">
                    <div class="theme-preview-header" :style="{ background: theme.secondary }"></div>
                    <div class="theme-preview-content"></div>
                  </div>
                  <span>{{ theme.name }}</span>
                </div>
              </div>
            </div>

            <div class="theme-section">
              <h3>Görünüm</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>Koyu Tema</h4>
                  <p>Koyu renk temasını kullan</p>
                </div>
                <label class="toggle">
                  <input v-model="themeSettings.darkMode" type="checkbox">
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <h4>Kompakt Görünüm</h4>
                  <p>Daha az boşluk ile kompakt görünüm</p>
                </div>
                <label class="toggle">
                  <input v-model="themeSettings.compact" type="checkbox">
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Settings',
  data() {
    return {
      activeTab: 'profile',
      user: {
        username: 'ahmetdaldemir',
        email: 'ahmet@example.com',
        avatar: 'https://ui-avatars.com/api/?name=ahmetdaldemir&background=3b82f6&color=fff'
      },
      profileForm: {
        username: 'ahmetdaldemir',
        email: 'ahmet@example.com',
        firstName: 'Ahmet',
        lastName: 'Daldemir',
        bio: 'Docker ve container teknolojileri ile ilgilenen yazılım geliştirici.'
      },
      passwordForm: {
        current: '',
        new: '',
        confirm: ''
      },
      dockerSettings: {
        socket: '/var/run/docker.sock',
        defaultCompose: 'docker-compose.yml',
        autoList: true,
        logDuration: '15'
      },
      themeSettings: {
        darkMode: false,
        compact: false
      },
      selectedTheme: 'blue',
      themes: [
        { id: 'blue', name: 'Mavi', primary: '#3b82f6', secondary: '#1e40af' },
        { id: 'green', name: 'Yeşil', primary: '#10b981', secondary: '#047857' },
        { id: 'purple', name: 'Mor', primary: '#8b5cf6', secondary: '#5b21b6' },
        { id: 'red', name: 'Kırmızı', primary: '#ef4444', secondary: '#b91c1c' },
        { id: 'orange', name: 'Turuncu', primary: '#f97316', secondary: '#c2410c' }
      ]
    }
  },
  methods: {
    updateProfile() {
      // Update profile logic
      console.log('Profile updated:', this.profileForm)
    },
    
    resetProfile() {
      this.profileForm = {
        username: 'ahmetdaldemir',
        email: 'ahmet@example.com',
        firstName: 'Ahmet',
        lastName: 'Daldemir',
        bio: 'Docker ve container teknolojileri ile ilgilenen yazılım geliştirici.'
      }
    },
    
    changePassword() {
      if (this.passwordForm.new !== this.passwordForm.confirm) {
        alert('Yeni şifreler eşleşmiyor!')
        return
      }
      // Change password logic
      console.log('Password changed')
      this.passwordForm = { current: '', new: '', confirm: '' }
    }
  }
}
</script>

<style scoped>
.settings-page {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: #64748b;
  margin: 0;
}

.settings-content {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
}

.settings-nav {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  height: fit-content;
}

.nav-section {
  margin-bottom: 2rem;
}

.nav-section:last-child {
  margin-bottom: 0;
}

.nav-section h3 {
  color: #374151;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1rem;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-list a {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  color: #64748b;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.2s;
}

.nav-list a:hover {
  background: #f8fafc;
  color: #374151;
}

.nav-list a.active {
  background: #dbeafe;
  color: #1e40af;
  font-weight: 500;
}

.settings-panel {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.tab-content {
  padding: 2rem;
}

.tab-header {
  margin-bottom: 2rem;
}

.tab-header h2 {
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.tab-header p {
  color: #64748b;
  margin: 0;
}

/* Profile Section */
.profile-section {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
}

.avatar {
  position: relative;
}

.avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.change-avatar-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
}

.avatar-info h3 {
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.avatar-info p {
  color: #64748b;
  margin: 0;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: #374151;
  font-weight: 500;
  font-size: 0.875rem;
}

.form-group input,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-actions {
  display: flex;
  gap: 1rem;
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

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-outline {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-outline:hover {
  background: #f8fafc;
}

/* Security Section */
.security-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.security-section {
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
}

.security-section h3 {
  color: #1e293b;
  margin-bottom: 1rem;
}

.security-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.two-factor {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.two-factor-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.two-factor-info i {
  font-size: 2rem;
  color: #6b7280;
}

.two-factor-info h4 {
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.two-factor-info p {
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
}

/* Docker Settings */
.docker-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.docker-section {
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
}

.docker-section h3 {
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-info h4 {
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.setting-info p {
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
}

.setting-input,
.setting-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  min-width: 200px;
}

/* Theme Settings */
.theme-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.theme-section {
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
}

.theme-section h3 {
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.theme-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.theme-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.theme-option:hover {
  border-color: #d1d5db;
}

.theme-option.active {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.theme-preview {
  width: 60px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

.theme-preview-header {
  height: 12px;
}

.theme-preview-content {
  height: 28px;
  background: white;
}

.theme-option span {
  font-size: 0.875rem;
  color: #374151;
  font-weight: 500;
}

/* Toggle Switch */
.toggle {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #3b82f6;
}

input:checked + .slider:before {
  transform: translateX(26px);
}

/* Responsive */
@media (max-width: 768px) {
  .settings-content {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .theme-options {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
