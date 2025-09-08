const amqp = require('amqplib');
const { lang } = require('../lang');
const { EMAIL_CONFIG } = require('../utils/constant');

class EmailQueueService {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.isConnected = false;
    this.queueName = process.env.EMAIL_QUEUE_NAME || 'email_queue';
    this.exchangeName = process.env.EMAIL_EXCHANGE_NAME || 'email_exchange';
  }

  async connect() {
    try {
      const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
      
      this.connection = await amqp.connect(RABBITMQ_URL);
      this.channel = await this.connection.createChannel();
      
      // Setup exchange dan queue
      await this.channel.assertExchange(this.exchangeName, 'fanout', { durable: true });
      await this.channel.assertQueue(this.queueName, { durable: true });
      await this.channel.bindQueue(this.queueName, this.exchangeName);
      
      this.isConnected = true;
      console.log('✅ Connected to RabbitMQ for email queue');
      
      // Handle connection errors
      this.connection.on('error', (err) => {
        console.error('RabbitMQ connection error:', err);
        this.isConnected = false;
      });
      
      this.connection.on('close', () => {
        console.log('RabbitMQ connection closed');
        this.isConnected = false;
      });
      
    } catch (error) {
      console.error('Error connecting to RabbitMQ:', error);
      this.isConnected = false;
      throw error;
    }
  }

  async publishEmail(emailData) {
    if (!this.isConnected) {
      await this.connect();
    }

    try {
      const message = {
        id: emailData.id || this.generateId(),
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
        maxRetries: emailData.maxRetries || EMAIL_CONFIG.MAX_RETRIES
      };

      await this.channel.publish(
        this.exchangeName,
        '',
        Buffer.from(JSON.stringify(message)),
        { persistent: true }
      );

      console.log(`📧 Email queued successfully: ${message.id}`);
      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('Error publishing email to queue:', error);
      throw error;
    }
  }

  async consumeEmails(emailHandler) {
    if (!this.isConnected) {
      await this.connect();
    }

    try {
      await this.channel.prefetch(1); // Process one email at a time
      
      console.log(`🔄 Starting email consumer for queue: ${this.queueName}`);
      
      await this.channel.consume(this.queueName, async (msg) => {
        if (msg !== null) {
          try {
            const emailData = JSON.parse(msg.content.toString());
            console.log(`📨 Processing email: ${emailData.id}`);
            
            await emailHandler(emailData);
            
            // Acknowledge message after successful processing
            this.channel.ack(msg);
            console.log(`✅ Email processed successfully: ${emailData.id}`);
            
          } catch (error) {
            console.error(`❌ Error processing email:`, error);
            
            // Handle retry logic
            const emailData = JSON.parse(msg.content.toString());
            if (emailData.retryCount < emailData.maxRetries) {
              emailData.retryCount++;
              console.log(`🔄 Retrying email ${emailData.id} (attempt ${emailData.retryCount})`);
              
              // Re-queue with delay
              setTimeout(() => {
                this.channel.publish(
                  this.exchangeName,
                  '',
                  Buffer.from(JSON.stringify(emailData)),
                  { persistent: true }
                );
              }, EMAIL_CONFIG.RETRY_DELAY * emailData.retryCount); // Exponential backoff
              
              this.channel.ack(msg);
            } else {
              console.error(`💀 Email failed permanently: ${emailData.id}`);
              // Log to dead letter queue or database
              await this.handleFailedEmail(emailData, error);
              this.channel.ack(msg);
            }
          }
        }
      });
      
    } catch (error) {
      console.error('Error setting up email consumer:', error);
      throw error;
    }
  }

  async handleFailedEmail(emailData, error) {
    // Log failed email to database or file
    console.error('Failed email details:', {
      id: emailData.id,
      to: emailData.to,
      subject: emailData.subject,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    
    // TODO: Implement database logging for failed emails
  }

  generateId() {
    return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async close() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.isConnected = false;
      console.log('🔌 RabbitMQ connection closed');
    } catch (error) {
      console.error('Error closing RabbitMQ connection:', error);
    }
  }
}

module.exports = EmailQueueService;
