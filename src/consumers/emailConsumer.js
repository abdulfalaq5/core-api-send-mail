const EmailQueueService = require('../services/emailQueueService');
const EmailService = require('../services/emailService');
const { EmailLogService } = require('../services/emailLogService');
const { EMAIL_PRIORITY } = require('../utils/constant');

class EmailConsumer {
  constructor() {
    this.queueService = new EmailQueueService();
    this.emailService = new EmailService();
    this.logService = new EmailLogService();
    this.isRunning = false;
  }

  async start() {
    try {
      console.log('🚀 Starting Email Consumer...');
      
      // Verify email transporter
      const isTransporterReady = await this.emailService.verifyTransporter('default');
      if (!isTransporterReady) {
        throw new Error('Email transporter is not ready');
      }

      this.isRunning = true;
      
      // Start consuming emails
      await this.queueService.consumeEmails(async (emailData) => {
        await this.processEmail(emailData);
      });

      console.log('✅ Email Consumer started successfully');
      
    } catch (error) {
      console.error('❌ Failed to start Email Consumer:', error);
      this.isRunning = false;
      throw error;
    }
  }

  async processEmail(emailData) {
    try {
      console.log(`📧 Processing email: ${emailData.id}`);
      
      // Validate email data
      this.validateEmailData(emailData);
      
      // Send email
      const result = await this.emailService.sendEmail(emailData);
      
      console.log(`✅ Email processed successfully: ${emailData.id}`, {
        messageId: result.messageId,
        processingTime: result.processingTime
      });
      
      return result;
      
    } catch (error) {
      console.error(`❌ Failed to process email ${emailData.id}:`, error);
      throw error;
    }
  }

  validateEmailData(emailData) {
    const requiredFields = ['from', 'to', 'subject'];
    
    for (const field of requiredFields) {
      if (!emailData[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(emailData.from)) {
      throw new Error('Invalid from email address');
    }

    // Validate to email (can be string or array)
    const toEmails = Array.isArray(emailData.to) ? emailData.to : [emailData.to];
    for (const email of toEmails) {
      if (!emailRegex.test(email)) {
        throw new Error(`Invalid to email address: ${email}`);
      }
    }

    // Validate CC emails if provided
    if (emailData.cc) {
      const ccEmails = Array.isArray(emailData.cc) ? emailData.cc : [emailData.cc];
      for (const email of ccEmails) {
        if (!emailRegex.test(email)) {
          throw new Error(`Invalid CC email address: ${email}`);
        }
      }
    }

    // Validate BCC emails if provided
    if (emailData.bcc) {
      const bccEmails = Array.isArray(emailData.bcc) ? emailData.bcc : [emailData.bcc];
      for (const email of bccEmails) {
        if (!emailRegex.test(email)) {
          throw new Error(`Invalid BCC email address: ${email}`);
        }
      }
    }
  }

  async stop() {
    try {
      console.log('🛑 Stopping Email Consumer...');
      this.isRunning = false;
      await this.queueService.close();
      console.log('✅ Email Consumer stopped successfully');
    } catch (error) {
      console.error('❌ Error stopping Email Consumer:', error);
      throw error;
    }
  }

  async getStatus() {
    const transporterStatus = await this.emailService.getTransporterStatus();
    
    return {
      isRunning: this.isRunning,
      isConnected: this.queueService.isConnected,
      transporterStatus,
      queueName: this.queueService.queueName,
      exchangeName: this.queueService.exchangeName
    };
  }

  // Method untuk testing email sending
  async sendTestEmail(testData = {}) {
    const defaultTestData = {
      id: `test_${Date.now()}`,
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: testData.to || 'test@mailtrap.io', // Use valid test email
      subject: testData.subject || 'Test Email from API Send Mail',
      html: testData.html || `
        <h2>Test Email</h2>
        <p>This is a test email sent from the API Send Mail system.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
        <p>System: ${process.env.APP_NAME || 'Express Boilerplate'}</p>
      `,
      text: testData.text || 'This is a test email sent from the API Send Mail system.'
    };

    try {
      const result = await this.processEmail(defaultTestData);
      console.log('✅ Test email sent successfully:', result);
      return result;
    } catch (error) {
      console.error('❌ Test email failed:', error);
      throw error;
    }
  }
}

module.exports = EmailConsumer;
