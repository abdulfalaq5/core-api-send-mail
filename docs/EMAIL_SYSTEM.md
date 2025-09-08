# API Send Mail System

Sistem API Send Mail adalah layanan terpusat untuk mengirimkan email dari berbagai sistem melalui RabbitMQ queue. Sistem ini menangani semua konfigurasi email dan menyediakan logging yang komprehensif.

## Fitur Utama

- ✅ **Queue-based Email Processing**: Menggunakan RabbitMQ untuk antrian email
- ✅ **Multiple Email Providers**: Mendukung berbagai provider email (SMTP, Gmail, dll)
- ✅ **Comprehensive Logging**: Mencatat semua aktivitas pengiriman email
- ✅ **Retry Mechanism**: Otomatis retry untuk email yang gagal
- ✅ **REST API**: Endpoint untuk monitoring dan management
- ✅ **Graceful Shutdown**: Penanganan shutdown yang aman
- ✅ **Error Handling**: Penanganan error yang robust

## Arsitektur Sistem

```
Sistem Lain → RabbitMQ Queue → Email Consumer → Email Service → SMTP Provider
                    ↓
              Email Logging Service → Database
```

## Konfigurasi

### Environment Variables

Tambahkan konfigurasi berikut ke file `.env`:

```env
# RabbitMQ Configuration
RABBITMQ_PORT=5672
RABBITMQ_PORT_MANAGEMENT=15672
RABBITMQ_URL=amqp://guest:guest@localhost:5672
RABBITMQ_DEFAULT_USER=guest
RABBITMQ_DEFAULT_PASS=guest

# Email Queue Configuration
EMAIL_QUEUE_NAME=email_queue
EMAIL_EXCHANGE_NAME=email_exchange

# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@yourdomain.com
```

## Setup Database

Jalankan migration untuk membuat tabel email_logs:

```bash
npm run migrate
```

## Menjalankan Sistem

### 1. Start Email Consumer

```bash
# Development mode
npm run email:consumer

# Production mode
NODE_ENV=production npm run email:consumer
```

### 2. Check Status

```bash
npm run email:consumer:status
```

### 3. Test Email

```bash
npm run email:consumer:test
```

## API Endpoints

### Base URL: `/api/v1/email`

#### 1. Send Email Directly
```http
POST /api/v1/email/send
Content-Type: application/json

{
  "from": "sender@example.com",
  "to": "recipient@example.com",
  "subject": "Test Email",
  "html": "<h1>Hello World</h1>",
  "text": "Hello World",
  "cc": ["cc@example.com"],
  "bcc": ["bcc@example.com"],
  "attachments": [
    {
      "filename": "document.pdf",
      "path": "/path/to/document.pdf"
    }
  ],
  "priority": "normal"
}
```

#### 2. Queue Email for Sending
```http
POST /api/v1/email/queue
Content-Type: application/json

{
  "from": "sender@example.com",
  "to": "recipient@example.com",
  "subject": "Queued Email",
  "html": "<h1>This email will be queued</h1>",
  "maxRetries": 3
}
```

#### 3. Get Email Logs
```http
GET /api/v1/email/logs?page=1&limit=20&status=sent&date_from=2024-01-01&date_to=2024-12-31
```

#### 4. Get Email Statistics
```http
GET /api/v1/email/stats?date_from=2024-01-01&date_to=2024-12-31
```

#### 5. Get Service Status
```http
GET /api/v1/email/status
```

#### 6. Send Test Email
```http
POST /api/v1/email/test
Content-Type: application/json

{
  "to": "test@example.com",
  "subject": "Test Email",
  "html": "<h1>Test</h1>"
}
```

#### 7. Cleanup Old Logs
```http
DELETE /api/v1/email/logs/cleanup?days=30
```

## Struktur Data Email

### Email Queue Message Format

```json
{
  "id": "email_1234567890_abc123",
  "from": "sender@example.com",
  "to": ["recipient1@example.com", "recipient2@example.com"],
  "cc": ["cc@example.com"],
  "bcc": ["bcc@example.com"],
  "subject": "Email Subject",
  "html": "<h1>HTML Content</h1>",
  "text": "Plain text content",
  "attachments": [
    {
      "filename": "document.pdf",
      "path": "/path/to/document.pdf",
      "contentType": "application/pdf"
    }
  ],
  "priority": "normal",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "retryCount": 0,
  "maxRetries": 3,
  "transporter": "default"
}
```

### Email Log Database Schema

```sql
CREATE TABLE email_logs (
  id SERIAL PRIMARY KEY,
  email_id VARCHAR(255) NOT NULL,
  from_email VARCHAR(255) NOT NULL,
  to_email TEXT NOT NULL,
  cc_email TEXT,
  bcc_email TEXT,
  subject VARCHAR(500) NOT NULL,
  html_content TEXT,
  text_content TEXT,
  attachments TEXT, -- JSON string
  priority VARCHAR(20) DEFAULT 'normal',
  status VARCHAR(20) DEFAULT 'pending',
  message_id VARCHAR(255),
  response TEXT,
  transporter VARCHAR(100),
  processing_time INTEGER, -- milliseconds
  error_message TEXT,
  error_code VARCHAR(50),
  error_stack TEXT,
  sent_at TIMESTAMP,
  failed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Penggunaan dari Sistem Lain

### 1. Menggunakan RabbitMQ Publisher

```javascript
const EmailQueueService = require('./path/to/emailQueueService');

const queueService = new EmailQueueService();

// Queue email untuk dikirim
const emailData = {
  from: 'system@yourcompany.com',
  to: 'user@example.com',
  subject: 'Welcome to Our System',
  html: '<h1>Welcome!</h1><p>Thank you for joining us.</p>',
  attachments: [
    {
      filename: 'welcome.pdf',
      path: '/path/to/welcome.pdf'
    }
  ]
};

await queueService.publishEmail(emailData);
```

### 2. Menggunakan HTTP API

```javascript
const axios = require('axios');

// Queue email via API
const response = await axios.post('http://api-send-mail:3000/api/v1/email/queue', {
  from: 'system@yourcompany.com',
  to: 'user@example.com',
  subject: 'Welcome to Our System',
  html: '<h1>Welcome!</h1><p>Thank you for joining us.</p>'
});

console.log('Email queued:', response.data);
```

## Monitoring dan Maintenance

### 1. Monitoring Logs

```bash
# View email logs
curl "http://localhost:3000/api/v1/email/logs?status=failed&limit=10"

# Get statistics
curl "http://localhost:3000/api/v1/email/stats"
```

### 2. Health Check

```bash
# Check service status
curl "http://localhost:3000/api/v1/email/status"
```

### 3. Cleanup Old Logs

```bash
# Delete logs older than 30 days
curl -X DELETE "http://localhost:3000/api/v1/email/logs/cleanup?days=30"
```

## Error Handling

Sistem ini menangani berbagai jenis error:

1. **Connection Errors**: RabbitMQ connection issues
2. **SMTP Errors**: Email provider connection issues
3. **Validation Errors**: Invalid email addresses or data
4. **Retry Logic**: Automatic retry dengan exponential backoff
5. **Dead Letter Queue**: Email yang gagal permanen

## Best Practices

1. **Email Validation**: Selalu validasi email address sebelum mengirim
2. **Rate Limiting**: Implementasi rate limiting untuk mencegah spam
3. **Monitoring**: Monitor queue size dan processing time
4. **Logging**: Gunakan structured logging untuk debugging
5. **Security**: Gunakan environment variables untuk credentials
6. **Testing**: Test email functionality secara berkala

## Troubleshooting

### Common Issues

1. **RabbitMQ Connection Failed**
   - Check RabbitMQ service status
   - Verify connection credentials
   - Check network connectivity

2. **SMTP Authentication Failed**
   - Verify SMTP credentials
   - Check if 2FA is enabled (use app password)
   - Verify SMTP settings

3. **Email Not Delivered**
   - Check spam folder
   - Verify recipient email address
   - Check SMTP provider logs

4. **High Queue Size**
   - Check consumer status
   - Verify email service configuration
   - Monitor system resources

## Support

Untuk pertanyaan atau masalah teknis, silakan buat issue di repository atau hubungi tim development.
