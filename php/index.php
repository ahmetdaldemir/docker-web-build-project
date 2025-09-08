<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PHP + MongoDB Test</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
        }
        .container {
            background: rgba(255,255,255,0.1);
            padding: 30px;
            border-radius: 15px;
            backdrop-filter: blur(10px);
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        }
        h1 {
            text-align: center;
            margin-bottom: 30px;
        }
        .info-box {
            background: rgba(255,255,255,0.2);
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        .status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: bold;
            margin: 5px;
        }
        .success { background: #4ade80; color: #065f46; }
        .error { background: #f87171; color: #991b1b; }
        .warning { background: #fbbf24; color: #92400e; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🐳 Docker Compose Test Uygulaması</h1>
        
        <div class="info-box">
            <h2>📊 Sistem Bilgileri</h2>
            <p><strong>PHP Versiyonu:</strong> <?php echo phpversion(); ?></p>
            <p><strong>Sunucu:</strong> <?php echo $_SERVER['SERVER_SOFTWARE'] ?? 'Apache'; ?></p>
            <p><strong>Zaman:</strong> <?php echo date('Y-m-d H:i:s'); ?></p>
        </div>

        <div class="info-box">
            <h2>🔗 MongoDB Bağlantı Testi</h2>
            <?php
            try {
                // MongoDB bağlantısı test et
                $mongo = new MongoDB\Driver\Manager("mongodb://admin:password123@mongodb:27017/myapp");
                
                // Test komutu
                $command = new MongoDB\Driver\Command(['ping' => 1]);
                $mongo->executeCommand('myapp', $command);
                
                echo '<span class="status success">✅ MongoDB Bağlantısı Başarılı!</span>';
                
                // Test verisi ekle
                $bulk = new MongoDB\Driver\BulkWrite;
                $bulk->insert(['test' => 'Docker Compose Test', 'timestamp' => new MongoDB\BSON\UTCDateTime()]);
                $mongo->executeBulkWrite('myapp.test_collection', $bulk);
                
                echo '<span class="status success">✅ Test Verisi Eklendi!</span>';
                
            } catch (Exception $e) {
                echo '<span class="status error">❌ MongoDB Bağlantı Hatası: ' . $e->getMessage() . '</span>';
            }
            ?>
        </div>

        <div class="info-box">
            <h2>🌐 Servis Durumu</h2>
            <p><span class="status success">✅ PHP Web Server: Çalışıyor</span></p>
            <p><span class="status success">✅ Apache: Çalışıyor</span></p>
            <p><span class="status warning">⚠️ MongoDB: Bağlantı test ediliyor...</span></p>
        </div>

        <div class="info-box">
            <h2>📝 Docker Compose Bilgileri</h2>
            <p><strong>Web Server:</strong> http://localhost:8080</p>
            <p><strong>MongoDB:</strong> localhost:27017</p>
            <p><strong>PhpMyAdmin:</strong> http://localhost:8081</p>
        </div>
    </div>
</body>
</html>
