<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <div class="logo">
          <i class="fab fa-docker"></i>
          <span>Docker Compose Monitor</span>
        </div>
        <p class="subtitle">Container'larınızı yönetin</p>
      </div>
      
      <div class="login-form">
        <h2>Giriş Yap</h2>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="username">Kullanıcı Adı</label>
            <input 
              id="username"
              v-model="form.username" 
              type="text" 
              placeholder="Kullanıcı adınızı girin"
              required
            >
          </div>
          
          <div class="form-group">
            <label for="password">Şifre</label>
            <input 
              id="password"
              v-model="form.password" 
              type="password" 
              placeholder="Şifrenizi girin"
              required
            >
          </div>
          
          <div class="form-options">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.rememberMe">
              <span>Beni hatırla</span>
            </label>
            <a href="#" class="forgot-password">Şifremi unuttum</a>
          </div>
          
          <button type="submit" class="login-btn" :disabled="loading">
            <i v-if="loading" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-sign-in-alt"></i>
            {{ loading ? 'Giriş yapılıyor...' : 'Giriş Yap' }}
          </button>
        </form>
        
        <div class="login-footer">
          <p>Hesabınız yok mu? <a href="#" @click="showRegister = true">Kayıt olun</a></p>
        </div>
      </div>
    </div>
    
    <!-- Register Modal -->
    <div v-if="showRegister" class="modal-overlay" @click="showRegister = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Kayıt Ol</h3>
          <button @click="showRegister = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label>Kullanıcı Adı</label>
            <input v-model="registerForm.username" type="text" required>
          </div>
          
          <div class="form-group">
            <label>E-posta</label>
            <input v-model="registerForm.email" type="email" required>
          </div>
          
          <div class="form-group">
            <label>Şifre</label>
            <input v-model="registerForm.password" type="password" required>
          </div>
          
          <div class="form-group">
            <label>Şifre Tekrar</label>
            <input v-model="registerForm.confirmPassword" type="password" required>
          </div>
          
          <button type="submit" class="register-btn">
            <i class="fas fa-user-plus"></i>
            Kayıt Ol
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    return {
      form: {
        username: '',
        password: '',
        rememberMe: false
      },
      registerForm: {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      loading: false,
      showRegister: false
    }
  },
  methods: {
    async handleLogin() {
      this.loading = true
      try {
        // Simulate login
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Store user data
        localStorage.setItem('user', JSON.stringify({
          username: this.form.username,
          email: `${this.form.username}@example.com`,
          avatar: `https://ui-avatars.com/api/?name=${this.form.username}&background=3b82f6&color=fff`
        }))
        
        this.$router.push('/dashboard')
      } catch (error) {
        console.error('Login error:', error)
      } finally {
        this.loading = false
      }
    },
    
    async handleRegister() {
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        alert('Şifreler eşleşmiyor!')
        return
      }
      
      // Simulate registration
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Auto login after registration
      localStorage.setItem('user', JSON.stringify({
        username: this.registerForm.username,
        email: this.registerForm.email,
        avatar: `https://ui-avatars.com/api/?name=${this.registerForm.username}&background=3b82f6&color=fff`
      }))
      
      this.showRegister = false
      this.$router.push('/dashboard')
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.login-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  width: 100%;
  max-width: 400px;
}

.login-header {
  background: #1e293b;
  color: white;
  padding: 2rem;
  text-align: center;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.logo i {
  font-size: 2rem;
  color: #0ea5e9;
}

.subtitle {
  color: #94a3b8;
  margin: 0;
}

.login-form {
  padding: 2rem;
}

.login-form h2 {
  color: #1e293b;
  margin-bottom: 1.5rem;
  text-align: center;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #374151;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #6b7280;
}

.checkbox-label input {
  width: auto;
  margin: 0;
}

.forgot-password {
  color: #3b82f6;
  text-decoration: none;
  font-size: 0.875rem;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  padding: 0.75rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.login-btn:hover:not(:disabled) {
  background: #2563eb;
}

.login-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.login-footer {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.login-footer a {
  color: #3b82f6;
  text-decoration: none;
}

.login-footer a:hover {
  text-decoration: underline;
}

/* Modal Styles */
.modal-overlay {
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
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0.25rem;
}

.close-btn:hover {
  color: #374151;
}

.modal-content form {
  padding: 1.5rem;
}

.register-btn {
  width: 100%;
  padding: 0.75rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.register-btn:hover {
  background: #059669;
}
</style>
