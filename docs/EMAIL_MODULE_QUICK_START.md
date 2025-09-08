# Email Module - Quick Start Guide

Email Module menyediakan endpoint sederhana untuk mengirim email melalui RabbitMQ queue. Sistem lain tidak perlu setup RabbitMQ, cukup hit endpoint ini saja.

## 🚀 Quick Start

### 1. Pastikan Email Consumer Berjalan
```bash
npm run email:consumer
```

### 2. Test Endpoint
```bash
npm run email:module:test
```

## 📧 Endpoint Utama

### Send Single Email
```bash
curl -X POST http://localhost:3000/api/v1/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "user@example.com",
    "subject": "Test Email",
    "html": "<h1>Hello!</h1>",
    "text": "Hello!"
  }'
```

### Send Bulk Email
```bash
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
```

### Check Queue Status
```bash
curl -X GET http://localhost:3000/api/v1/email/queue-status
```

## 📋 Request Format

### Single Email
```json
{
  "to": "recipient@example.com",        // Required
  "subject": "Email Subject",           // Required
  "html": "<h1>HTML Content</h1>",     // Required (or text)
  "text": "Plain text content",        // Optional
  "from": "sender@example.com",        // Optional
  "cc": ["cc@example.com"],            // Optional
  "bcc": ["bcc@example.com"],          // Optional
  "priority": "normal",                // Optional: low, normal, high
  "maxRetries": 3,                     // Optional: 1-10
  "metadata": {                        // Optional
    "campaignId": "campaign_123"
  }
}
```

### Bulk Email
```json
{
  "emails": [                          // Required
    {
      "to": "user1@example.com",       // Required
      "metadata": {                    // Optional
        "name": "John Doe",
        "userId": "123"
      }
    }
  ],
  "template": {                        // Required
    "subject": "Welcome {{name}}!",    // Required
    "html": "<h1>Welcome {{name}}!</h1>", // Required (or text)
    "text": "Welcome {{name}}!",       // Optional
    "from": "noreply@example.com",     // Optional
    "priority": "normal",              // Optional
    "maxRetries": 3                    // Optional
  }
}
```

## ✅ Response Format

### Success Response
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

### Error Response
```json
{
  "status": false,
  "message": "Missing required fields: to, subject, and (html or text)",
  "data": null
}
```

## 🔧 Integration Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

// Send email
const sendEmail = async (to, subject, content) => {
  try {
    const response = await axios.post('http://localhost:3000/api/v1/email/send', {
      to,
      subject,
      html: content
    });
    return response.data;
  } catch (error) {
    console.error('Email error:', error.response.data);
    throw error;
  }
};

// Usage
sendEmail('user@example.com', 'Welcome!', '<h1>Welcome to our service!</h1>');
```

### PHP
```php
<?php
function sendEmail($to, $subject, $html) {
    $data = [
        'to' => $to,
        'subject' => $subject,
        'html' => $html
    ];
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'http://localhost:3000/api/v1/email/send');
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    return json_decode($response, true);
}

// Usage
$result = sendEmail('user@example.com', 'Welcome!', '<h1>Welcome!</h1>');
?>
```

### Python
```python
import requests
import json

def send_email(to, subject, html):
    data = {
        'to': to,
        'subject': subject,
        'html': html
    }
    
    response = requests.post(
        'http://localhost:3000/api/v1/email/send',
        json=data,
        headers={'Content-Type': 'application/json'}
    )
    
    return response.json()

# Usage
result = send_email('user@example.com', 'Welcome!', '<h1>Welcome!</h1>')
```

## 🛠️ Troubleshooting

### Queue Not Connected
```bash
# Check RabbitMQ status
curl -X GET http://localhost:3000/api/v1/email/queue-status

# Start email consumer
npm run email:consumer
```

### Email Not Sending
1. Check email consumer is running
2. Check RabbitMQ connection
3. Check SMTP configuration in `.env`
4. Check email logs

### Validation Errors
- Ensure `to` is valid email format
- Ensure `subject` is provided and not empty
- Ensure either `html` or `text` is provided
- Check field types match requirements

## 📚 Full Documentation

Untuk dokumentasi lengkap, lihat [EMAIL_MODULE_API.md](docs/EMAIL_MODULE_API.md)
