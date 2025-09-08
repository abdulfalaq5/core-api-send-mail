# Email Module API Documentation

Module email ini menyediakan endpoint untuk mengirim email melalui RabbitMQ queue. Sistem lain tidak perlu setup RabbitMQ, cukup hit endpoint ini saja.

## Base URL
```
/api/v1/email
```

## Endpoints

### 1. Send Single Email
**POST** `/api/v1/email/send`

Mengirim email tunggal ke antrian RabbitMQ.

#### Request Body
```json
{
  "to": "recipient@example.com",
  "subject": "Test Email Subject",
  "html": "<h1>Hello World!</h1><p>This is a test email.</p>",
  "text": "Hello World! This is a test email.",
  "from": "sender@example.com",
  "cc": ["cc1@example.com", "cc2@example.com"],
  "bcc": ["bcc1@example.com"],
  "attachments": [
    {
      "filename": "document.pdf",
      "content": "base64encodedcontent",
      "contentType": "application/pdf"
    }
  ],
  "priority": "normal",
  "maxRetries": 3,
  "metadata": {
    "campaignId": "campaign_123",
    "userId": "user_456"
  }
}
```

#### Required Fields
- `to` (string): Email penerima
- `subject` (string): Subjek email
- `html` atau `text` (string): Konten email (minimal salah satu)

#### Optional Fields
- `from` (string): Email pengirim (default: SMTP_FROM dari env)
- `cc` (array): Email CC
- `bcc` (array): Email BCC
- `attachments` (array): Lampiran email
- `priority` (string): Prioritas email (`low`, `normal`, `high`)
- `maxRetries` (number): Maksimal retry (1-10)
- `metadata` (object): Data tambahan

#### Response Success
```json
{
  "status": true,
  "message": "Email successfully queued for sending",
  "data": {
    "messageId": "email_1640995200000_abc123def",
    "status": "queued",
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

#### Response Error
```json
{
  "status": false,
  "message": "Missing required fields: to, subject, and (html or text)",
  "data": null
}
```

### 2. Send Bulk Email
**POST** `/api/v1/email/send-bulk`

Mengirim email dalam jumlah banyak dengan template yang sama.

#### Request Body
```json
{
  "emails": [
    {
      "to": "user1@example.com",
      "metadata": {
        "name": "John Doe",
        "userId": "123"
      }
    },
    {
      "to": "user2@example.com",
      "metadata": {
        "name": "Jane Smith",
        "userId": "456"
      }
    }
  ],
  "template": {
    "subject": "Welcome {{name}}!",
    "html": "<h1>Welcome {{name}}!</h1><p>Your user ID is {{userId}}</p>",
    "text": "Welcome {{name}}! Your user ID is {{userId}}",
    "from": "noreply@example.com",
    "priority": "normal",
    "maxRetries": 3
  }
}
```

#### Required Fields
- `emails` (array): Array objek email dengan minimal field `to`
- `template` (object): Template email dengan `subject` dan (`html` atau `text`)

#### Response Success
```json
{
  "status": true,
  "message": "Bulk email processing completed. 2 emails queued successfully, 0 failed",
  "data": {
    "totalEmails": 2,
    "successful": 2,
    "failed": 0,
    "results": [
      {
        "index": 0,
        "email": "user1@example.com",
        "messageId": "email_1640995200000_abc123def",
        "status": "queued"
      },
      {
        "index": 1,
        "email": "user2@example.com",
        "messageId": "email_1640995200001_def456ghi",
        "status": "queued"
      }
    ]
  }
}
```

### 3. Get Queue Status
**GET** `/api/v1/email/queue-status`

Mengecek status koneksi ke RabbitMQ queue.

#### Response
```json
{
  "status": true,
  "message": "Email queue status retrieved successfully",
  "data": {
    "isConnected": true,
    "queueName": "email_queue",
    "exchangeName": "email_exchange",
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

## Error Codes

- `400`: Bad Request - Data request tidak valid
- `500`: Internal Server Error - Error server atau koneksi RabbitMQ

## Contoh Penggunaan

### JavaScript/Node.js
```javascript
const axios = require('axios');

// Send single email
const sendEmail = async () => {
  try {
    const response = await axios.post('http://localhost:3000/api/v1/email/send', {
      to: 'user@example.com',
      subject: 'Test Email',
      html: '<h1>Hello!</h1>',
      text: 'Hello!'
    });
    
    console.log('Email queued:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Send bulk email
const sendBulkEmail = async () => {
  try {
    const response = await axios.post('http://localhost:3000/api/v1/email/send-bulk', {
      emails: [
        { to: 'user1@example.com', metadata: { name: 'John' } },
        { to: 'user2@example.com', metadata: { name: 'Jane' } }
      ],
      template: {
        subject: 'Welcome {{name}}!',
        html: '<h1>Welcome {{name}}!</h1>'
      }
    });
    
    console.log('Bulk email queued:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};
```

### cURL
```bash
# Send single email
curl -X POST http://localhost:3000/api/v1/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "user@example.com",
    "subject": "Test Email",
    "html": "<h1>Hello!</h1>",
    "text": "Hello!"
  }'

# Send bulk email
curl -X POST http://localhost:3000/api/v1/email/send-bulk \
  -H "Content-Type: application/json" \
  -d '{
    "emails": [
      {"to": "user1@example.com", "metadata": {"name": "John"}},
      {"to": "user2@example.com", "metadata": {"name": "Jane"}}
    ],
    "template": {
      "subject": "Welcome {{name}}!",
      "html": "<h1>Welcome {{name}}!</h1>"
    }
  }'

# Check queue status
curl -X GET http://localhost:3000/api/v1/email/queue-status
```

## Catatan Penting

1. **Email Consumer**: Pastikan email consumer berjalan untuk memproses email dari queue
2. **RabbitMQ**: Pastikan RabbitMQ server berjalan dan dapat diakses
3. **Environment Variables**: Pastikan konfigurasi RabbitMQ dan SMTP sudah benar di file `.env`
4. **Template Variables**: Untuk bulk email, gunakan `{{variableName}}` untuk placeholder yang akan diganti dengan data dari metadata
5. **Rate Limiting**: Pertimbangkan untuk menambahkan rate limiting jika diperlukan
6. **Monitoring**: Gunakan endpoint `/queue-status` untuk monitoring kesehatan sistem
