# 🚀 API Send Mail System

Sistem terpusat untuk mengirimkan email dari berbagai aplikasi melalui RabbitMQ queue dengan logging komprehensif.

## ✨ Fitur Utama

- 🔄 **Queue-based Processing**: Menggunakan RabbitMQ untuk antrian email yang reliable
- 📧 **Multiple Providers**: Mendukung berbagai provider email (SMTP, Gmail, Mailgun, dll)
- 📊 **Comprehensive Logging**: Mencatat semua aktivitas pengiriman email ke database
- 🔁 **Auto Retry**: Otomatis retry untuk email yang gagal dengan exponential backoff
- 🌐 **REST API**: Endpoint lengkap untuk monitoring dan management
- 🛡️ **Error Handling**: Penanganan error yang robust dan graceful shutdown
- 📈 **Monitoring**: Dashboard dan statistik pengiriman email

## 🏗️ Arsitektur

```
┌─────────────────┐    ┌──────────────┐    ┌─────────────────┐    ┌─────────────┐
│   Sistem Lain   │───▶│  RabbitMQ    │───▶│ Email Consumer  │───▶│ SMTP Server │
│                 │    │   Queue      │    │                 │    │             │
└─────────────────┘    └──────────────┘    └─────────────────┘    └─────────────┘
                                │                    │
                                ▼                    ▼
                       ┌──────────────┐    ┌─────────────────┐
                       │ Email Logs   │    │   Database      │
                       │ Service      │    │                 │
                       └──────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

Copy `environment.example` ke `.env` dan sesuaikan konfigurasi:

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

### 3. Setup Database

```bash
npm run migrate
```

### 4. Start Services

```bash
# Start API Server
npm run dev

# Start Email Consumer (terminal terpisah)
npm run email:consumer
```

### 5. Test Email

```bash
# Test via command line
npm run email:consumer:test

# Test via API
curl -X POST http://localhost:3000/api/v1/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com"}'
```

## 📚 Dokumentasi Lengkap

- [📖 Email System Documentation](./docs/EMAIL_SYSTEM.md)
- [🔧 API Reference](./docs/API_REFERENCE.md)
- [📝 Examples](./examples/)

## 🛠️ Scripts

```bash
# Development
npm run dev                    # Start API server
npm run email:consumer         # Start email consumer

# Production
npm start                      # Start API server
NODE_ENV=production npm run email:consumer

# Monitoring
npm run email:consumer:status  # Check consumer status
npm run email:consumer:test    # Send test email

# Database
npm run migrate                # Run migrations
```

## 🌐 API Endpoints

### Email Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/email/send` | Send email directly |
| `POST` | `/api/v1/email/queue` | Queue email for sending |
| `POST` | `/api/v1/email/test` | Send test email |

### Monitoring & Logs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/email/logs` | Get email logs |
| `GET` | `/api/v1/email/logs/:id` | Get specific log |
| `GET` | `/api/v1/email/stats` | Get email statistics |
| `GET` | `/api/v1/email/status` | Get service status |
| `DELETE` | `/api/v1/email/logs/cleanup` | Cleanup old logs |

## 📊 Monitoring

### Check Service Status

```bash
curl http://localhost:3000/api/v1/email/status
```

### View Email Statistics

```bash
curl "http://localhost:3000/api/v1/email/stats?date_from=2024-01-01&date_to=2024-12-31"
```

### Get Failed Emails

```bash
curl "http://localhost:3000/api/v1/email/logs?status=failed&limit=10"
```

## 🔧 Konfigurasi Email Provider

### Gmail SMTP

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Mailgun

```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=postmaster@yourdomain.mailgun.org
SMTP_PASS=your_mailgun_password
```

### SendGrid

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key
```

## 📝 Contoh Penggunaan

### Dari Sistem Lain (RabbitMQ)

```javascript
const EmailClient = require('./examples/emailClient');

const emailClient = new EmailClient();

await emailClient.sendEmailViaQueue({
  from: 'system@yourcompany.com',
  to: 'user@example.com',
  subject: 'Welcome!',
  html: '<h1>Welcome to our system!</h1>'
});
```

### Dari Sistem Lain (HTTP API)

```javascript
const axios = require('axios');

const response = await axios.post('http://api-send-mail:3000/api/v1/email/queue', {
  from: 'system@yourcompany.com',
  to: 'user@example.com',
  subject: 'Welcome!',
  html: '<h1>Welcome to our system!</h1>'
});
```

## 🐳 Docker Support

### Docker Compose

```yaml
version: '3.8'
services:
  api-send-mail:
    build: .
    ports:
      - "3000:3000"
    environment:
      - RABBITMQ_URL=amqp://rabbitmq:5672
      - DB_HOST=postgres
    depends_on:
      - rabbitmq
      - postgres

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"

  postgres:
    image: postgres:13
    environment:
      - POSTGRES_DB=email_system
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
```

## 🔍 Troubleshooting

### Common Issues

1. **RabbitMQ Connection Failed**
   ```bash
   # Check RabbitMQ status
   docker ps | grep rabbitmq
   
   # Check logs
   docker logs rabbitmq-container
   ```

2. **SMTP Authentication Failed**
   ```bash
   # Test SMTP connection
   npm run email:consumer:test
   ```

3. **Email Not Delivered**
   - Check spam folder
   - Verify recipient email
   - Check SMTP provider logs

4. **High Queue Size**
   ```bash
   # Check consumer status
   npm run email:consumer:status
   ```

## 📈 Performance

- **Throughput**: ~100 emails/second
- **Queue Capacity**: Unlimited (depends on RabbitMQ)
- **Retry Logic**: Exponential backoff (5s, 10s, 20s)
- **Max Retries**: 3 attempts per email

## 🔒 Security

- Environment variables untuk credentials
- Input validation dan sanitization
- Rate limiting untuk API endpoints
- Secure SMTP connections (TLS/SSL)

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - see [LICENSE](./LICENSE) file

## 🆘 Support

- 📧 Email: support@yourcompany.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 📖 Documentation: [Wiki](https://github.com/your-repo/wiki)

---

**Made with ❤️ by Your Team**
