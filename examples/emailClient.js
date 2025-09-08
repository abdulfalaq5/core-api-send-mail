/**
 * Contoh penggunaan API Send Mail dari sistem lain
 * 
 * File ini menunjukkan bagaimana sistem lain dapat mengirim email
 * melalui API Send Mail menggunakan RabbitMQ atau HTTP API
 */

const amqp = require('amqplib');
const axios = require('axios');

class EmailClient {
  constructor(config = {}) {
    this.config = {
      rabbitmqUrl: config.rabbitmqUrl || process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
      apiUrl: config.apiUrl || process.env.EMAIL_API_URL || 'http://localhost:3000',
      queueName: config.queueName || 'email_queue',
      exchangeName: config.exchangeName || 'email_exchange',
      ...config
    };
    this.connection = null;
    this.channel = null;
  }

  /**
   * Mengirim email melalui RabbitMQ queue
   */
  async sendEmailViaQueue(emailData) {
    try {
      await this.connectRabbitMQ();
      
      const message = {
        id: this.generateEmailId(),
        from: emailData.from,
        to: emailData.to,
        cc: emailData.cc || [],
        bcc: emailData.bcc || [],
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        attachments: emailData.attachments || [],
        priority: emailData.priority || 'normal',
        timestamp: new Date().toISOString(),
        retryCount: 0,
        maxRetries: emailData.maxRetries || 3
      };

      await this.channel.publish(
        this.config.exchangeName,
        '',
        Buffer.from(JSON.stringify(message)),
        { persistent: true }
      );

      console.log(`✅ Email queued successfully: ${message.id}`);
      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('❌ Error queuing email:', error);
      throw error;
    }
  }

  /**
   * Mengirim email melalui HTTP API
   */
  async sendEmailViaAPI(emailData) {
    try {
      const response = await axios.post(`${this.config.apiUrl}/api/v1/email/queue`, {
        from: emailData.from,
        to: emailData.to,
        cc: emailData.cc,
        bcc: emailData.bcc,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        attachments: emailData.attachments,
        priority: emailData.priority,
        maxRetries: emailData.maxRetries
      });

      console.log('✅ Email sent via API:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error sending email via API:', error);
      throw error;
    }
  }

  /**
   * Mengirim email langsung (bypass queue)
   */
  async sendEmailDirect(emailData) {
    try {
      const response = await axios.post(`${this.config.apiUrl}/api/v1/email/send`, {
        from: emailData.from,
        to: emailData.to,
        cc: emailData.cc,
        bcc: emailData.bcc,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        attachments: emailData.attachments,
        priority: emailData.priority
      });

      console.log('✅ Email sent directly:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error sending email directly:', error);
      throw error;
    }
  }

  /**
   * Mengirim email bulk
   */
  async sendBulkEmails(emailList, method = 'queue') {
    const results = [];
    
    for (const emailData of emailList) {
      try {
        let result;
        if (method === 'queue') {
          result = await this.sendEmailViaQueue(emailData);
        } else if (method === 'api') {
          result = await this.sendEmailViaAPI(emailData);
        } else {
          result = await this.sendEmailDirect(emailData);
        }
        
        results.push({ success: true, ...result });
      } catch (error) {
        results.push({ 
          success: false, 
          error: error.message,
          emailData: {
            to: emailData.to,
            subject: emailData.subject
          }
        });
      }
    }

    return results;
  }

  /**
   * Mengirim email dengan template
   */
  async sendTemplateEmail(templateData) {
    const emailData = {
      ...templateData,
      html: this.renderTemplate(templateData.template, templateData.data)
    };
    
    return await this.sendEmailViaQueue(emailData);
  }

  /**
   * Render template sederhana
   */
  renderTemplate(template, data) {
    let rendered = template;
    
    for (const [key, value] of Object.entries(data)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      rendered = rendered.replace(regex, value);
    }
    
    return rendered;
  }

  /**
   * Koneksi ke RabbitMQ
   */
  async connectRabbitMQ() {
    if (!this.connection) {
      this.connection = await amqp.connect(this.config.rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertExchange(this.config.exchangeName, 'fanout', { durable: true });
    }
  }

  /**
   * Generate unique email ID
   */
  generateEmailId() {
    return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Close connection
   */
  async close() {
    if (this.channel) {
      await this.channel.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
  }
}

// Contoh penggunaan
async function exampleUsage() {
  const emailClient = new EmailClient({
    rabbitmqUrl: 'amqp://guest:guest@localhost:5672',
    apiUrl: 'http://localhost:3000'
  });

  try {
    // Contoh 1: Mengirim email sederhana
    await emailClient.sendEmailViaQueue({
      from: 'system@yourcompany.com',
      to: 'user@example.com',
      subject: 'Welcome to Our System',
      html: '<h1>Welcome!</h1><p>Thank you for joining us.</p>',
      text: 'Welcome! Thank you for joining us.'
    });

    // Contoh 2: Mengirim email dengan attachment
    await emailClient.sendEmailViaQueue({
      from: 'noreply@yourcompany.com',
      to: 'customer@example.com',
      cc: ['manager@yourcompany.com'],
      subject: 'Your Order Confirmation',
      html: '<h1>Order Confirmed</h1><p>Your order has been processed.</p>',
      attachments: [
        {
          filename: 'invoice.pdf',
          path: '/path/to/invoice.pdf',
          contentType: 'application/pdf'
        }
      ],
      priority: 'high'
    });

    // Contoh 3: Mengirim email dengan template
    await emailClient.sendTemplateEmail({
      from: 'marketing@yourcompany.com',
      to: 'subscriber@example.com',
      subject: 'Special Offer for {{name}}',
      template: `
        <h1>Hello {{name}}!</h1>
        <p>We have a special offer for you: {{offer}}</p>
        <p>Valid until: {{expiryDate}}</p>
        <p>Best regards,<br>{{companyName}}</p>
      `,
      data: {
        name: 'John Doe',
        offer: '50% off all products',
        expiryDate: '2024-12-31',
        companyName: 'Your Company'
      }
    });

    // Contoh 4: Mengirim email bulk
    const emailList = [
      {
        from: 'newsletter@yourcompany.com',
        to: 'user1@example.com',
        subject: 'Monthly Newsletter',
        html: '<h1>Newsletter</h1><p>This month\'s updates...</p>'
      },
      {
        from: 'newsletter@yourcompany.com',
        to: 'user2@example.com',
        subject: 'Monthly Newsletter',
        html: '<h1>Newsletter</h1><p>This month\'s updates...</p>'
      }
    ];

    const bulkResults = await emailClient.sendBulkEmails(emailList, 'queue');
    console.log('Bulk email results:', bulkResults);

    // Contoh 5: Mengirim email langsung (untuk testing)
    await emailClient.sendEmailDirect({
      from: 'test@yourcompany.com',
      to: 'test@example.com',
      subject: 'Test Email',
      html: '<h1>Test</h1><p>This is a test email.</p>'
    });

  } catch (error) {
    console.error('Error in example usage:', error);
  } finally {
    await emailClient.close();
  }
}

// Export untuk digunakan di modul lain
module.exports = EmailClient;

// Jalankan contoh jika file ini dijalankan langsung
if (require.main === module) {
  exampleUsage();
}
