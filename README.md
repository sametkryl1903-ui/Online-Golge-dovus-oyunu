# Gölge Arenası — prototip 0.1
Bu, çevrimiçi gölge dövüş oyunu için erken bir başlangıç prototipidir; tamamlanmış oyun veya hazır APK değildir.

## Sunucu
Node.js 20+ ile `npm install` ve `npm start` çalıştırın. WebSocket destekleyen bir sunucuya dağıtın. HTTPS arkasında `wss://` adresi kullanın.

## Android
GitHub Actions iş akışı Android debug APK üretmek için hazırlanmıştır. Önce `public/config.js` içindeki `GAME_SERVER_URL` alanına dağıtılmış sunucunun `wss://` adresi yazılmalıdır.

Eksikler: animasyonlar, zıplama, raund/yeniden başlatma, karakter seçimi, bağlantı güvenliği ve gecikme iyileştirmeleri.
