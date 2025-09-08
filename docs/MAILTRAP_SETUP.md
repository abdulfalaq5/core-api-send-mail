# 📧 Konfigurasi Mailtrap untuk Testing

File `.env` telah dikonfigurasi dengan Mailtrap untuk testing email. Berikut adalah konfigurasi yang telah diset:

## 🔧 Konfigurasi Mailtrap

```env
# Email Configuration - Mailtrap for Testing
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=913823552b2c06
SMTP_PASS=5fbfc8761fbe72
SMTP_FROM=noreply@yourdomain.com

# Legacy Email Configuration (for backward compatibility)
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=913823552b2c06
EMAIL_PASS=5fbfc8761fbe72
EMAIL_FROM=noreply@yourdomain.com
```

## 🚀 Cara Testing Email dengan Mailtrap

### 1. Start Services

```bash
# Terminal 1: Start API Server
npm run dev

# Terminal 2: Start Email Consumer
npm run email:consumer
```

### 2. Test Email via Command Line

```bash
# Test email consumer
npm run email:consumer:test

# Test email system lengkap
npm run email:test
```

### 3. Test Email via API

```bash
# Send test email
curl -X POST http://localhost:3000/api/v1/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com", "subject": "Test Email"}'

# Send email langsung
curl -X POST http://localhost:3000/api/v1/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "from": "noreply@yourdomain.com",
    "to": "test@example.com",
    "subject": "Test Email via API",
    "html": "<h1>Test Email</h1><p>This is a test email sent via Mailtrap.</p>"
  }'

# Queue email
curl -X POST http://localhost:3000/api/v1/email/queue \
  -H "Content-Type: application/json" \
  -d '{
    "from": "noreply@yourdomain.com",
    "to": "test@example.com",
    "subject": "Queued Email",
    "html": "<h1>Queued Email</h1><p>This email was queued.</p>"
  }'
```

### 4. Test dari Sistem Lain

```javascript
const EmailClient = require('./examples/emailClient');

const emailClient = new EmailClient();

// Test email via RabbitMQ
await emailClient.sendEmailViaQueue({
  from: 'noreply@yourdomain.com',
  to: 'test@example.com',
  subject: 'Test Email via RabbitMQ',
  html: '<h1>Test Email</h1><p>This email was sent via RabbitMQ queue.</p>'
});

// Test email via API
await emailClient.sendEmailViaAPI({
  from: 'noreply@yourdomain.com',
  to: 'test@example.com',
  subject: 'Test Email via API',
  html: '<h1>Test Email</h1><p>This email was sent via API.</p>'
});
```

## 📊 Monitoring Email

### Check Email Status

```bash
curl http://localhost:3000/api/v1/email/status
```

### Get Email Logs

```bash
curl "http://localhost:3000/api/v1/email/logs?limit=10"
```

### Get Email Statistics

```bash
curl "http://localhost:3000/api/v1/email/stats"
```

## 🔍 Verifikasi di Mailtrap

1. Buka [Mailtrap Dashboard](https://mailtrap.io/)
2. Login ke akun Anda
3. Pilih inbox yang sesuai dengan konfigurasi
4. Email yang dikirim akan muncul di inbox Mailtrap
5. Anda dapat melihat:
   - Email content (HTML dan text)
   - Headers
   - Attachments (jika ada)
   - Raw email data

## ⚠️ Catatan Penting

1. **Mailtrap hanya untuk testing** - Email tidak akan benar-benar dikirim ke penerima
2. **Sandbox Environment** - Semua email akan masuk ke inbox Mailtrap
3. **Rate Limiting** - Mailtrap memiliki batasan pengiriman email per menit
4. **Production** - Untuk production, ganti konfigurasi dengan SMTP provider yang sesungguhnya

## 🔄 Switch ke Production

Untuk production, ganti konfigurasi di `.env`:

```env
# Production Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_production_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@yourdomain.com
```

## 🧪 Test Scenarios

### 1. Basic Email Test
```bash
npm run email:consumer:test
```

### 2. API Test
```bash
curl -X POST http://localhost:3000/api/v1/email/test
```

### 3. Queue Test
```bash
curl -X POST http://localhost:3000/api/v1/email/queue \
  -H "Content-Type: application/json" \
  -d '{"from": "test@example.com", "to": "test@example.com", "subject": "Test", "html": "<h1>Test</h1>"}'
```

### 4. Bulk Email Test
```javascript
const emailList = [
  { from: 'test@example.com', to: 'test1@example.com', subject: 'Test 1', html: '<h1>Test 1</h1>' },
  { from: 'test@example.com', to: 'test2@example.com', subject: 'Test 2', html: '<h1>Test 2</h1>' }
];

const results = await emailClient.sendBulkEmails(emailList, 'api');
console.log('Bulk email results:', results);
```

## 📈 Expected Results

Setelah menjalankan test, Anda akan melihat:

1. **Console Logs**: Konfirmasi email berhasil dikirim
2. **Mailtrap Inbox**: Email muncul di dashboard Mailtrap
3. **Database Logs**: Log email tersimpan di tabel `email_logs`
4. **API Response**: Response sukses dari API endpoints

Sistem email dengan Mailtrap telah siap untuk testing! 🎉
