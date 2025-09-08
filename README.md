# Docker Compose Monitor

Docker Compose dosyalarının çıktısını web tarayıcısında anlık olarak izlemenizi sağlayan modern bir uygulama.

## Özellikler

- 🐳 Docker Compose çıktısını anlık izleme
- 🎨 Modern ve kullanıcı dostu arayüz (Vue.js)
- ⚡ WebSocket ile gerçek zamanlı güncellemeler
- 📱 Responsive tasarım
- 🎯 Repository ve Build Log bölümleri
- 🚀 Kolay kullanım

## Kurulum

### Gereksinimler

- Node.js (v14 veya üzeri)
- Docker ve Docker Compose
- npm veya yarn

### Adımlar

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

2. **Frontend bağımlılıklarını yükleyin:**
   ```bash
   npm run install-frontend
   ```

3. **Frontend'i build edin:**
   ```bash
   npm run build
   ```

4. **Uygulamayı başlatın:**
   ```bash
   npm start
   ```

5. **Tarayıcınızda açın:**
   ```
   http://localhost:3000
   ```

## Geliştirme Modu

Geliştirme için ayrı ayrı çalıştırabilirsiniz:

### Backend (Terminal 1)
```bash
npm run dev
```

### Frontend (Terminal 2)
```bash
cd frontend
npm run serve
```

## Kullanım

1. **Docker Compose Dosyası:** Varsayılan olarak `docker-compose.yml` kullanılır. Farklı bir dosya adı girebilirsiniz.

2. **Proje Adı:** Opsiyonel olarak Docker Compose proje adı belirleyebilirsiniz.

3. **Başlat:** Docker Compose'u başlatmak için "Başlat" butonuna tıklayın.

4. **İzleme:** Build log'u sağ panelde anlık olarak izleyebilirsiniz.

5. **Durdur:** İşlemi durdurmak için "Durdur" butonuna tıklayın.

## API Endpoints

- `GET /api/status` - Aktif işlemlerin durumunu getirir
- `POST /api/start-compose` - Docker Compose'u başlatır
- `POST /api/stop-compose` - Docker Compose'u durdurur

## WebSocket Events

- `compose-output` - Docker Compose çıktısı
- `compose-finished` - İşlem tamamlandığında
- `compose-error` - Hata oluştuğunda
- `status-update` - Durum güncellemesi

## Teknolojiler

- **Backend:** Node.js, Express.js, Socket.IO
- **Frontend:** Vue.js 3, Vue Router
- **Styling:** CSS3, Font Awesome
- **Real-time:** WebSocket (Socket.IO)

## Lisans


## Geliştirme
- Suncuu baglantısı sağlanabilecek.
- Bağlantı saglandıgında sunucudaki docker container listelenecek veya sunucuya docker contianer olusturulabilecek 


MIT License
