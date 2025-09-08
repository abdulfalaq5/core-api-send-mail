const nodemailer = require('nodemailer');
const { EmailLogService } = require('./emailLogService');

class EmailService {
  constructor() {
    this.transporters = new Map();
    this.logService = new EmailLogService();
    this.setupDefaultTransporter();
  }

  setupDefaultTransporter() {
    // Default SMTP configuration
    const defaultConfig = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      },
      debug: process.env.NODE_ENV === 'development',
      logger: process.env.NODE_ENV === 'development'
    };

    this.transporters.set('default', nodemailer.createTransport(defaultConfig));
  }

  async addTransporter(name, config) {
    try {
      const transporter = nodemailer.createTransport(config);
      await transporter.verify();
      this.transporters.set(name, transporter);
      console.log(`✅ Email transporter '${name}' added successfully`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to add transporter '${name}':`, error);
      return false;
    }
  }

  async sendEmail(emailData) {
    const startTime = Date.now();
    let logId = null;

    try {
      // Log email attempt
      logId = await this.logService.logEmailAttempt(emailData);

      // Prepare email options
      const mailOptions = {
        from: emailData.from,
        to: emailData.to,
        cc: emailData.cc,
        bcc: emailData.bcc,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        attachments: emailData.attachments || []
      };

      // Choose transporter (default or specified)
      const transporterName = emailData.transporter || 'default';
      const transporter = this.transporters.get(transporterName);

      if (!transporter) {
        throw new Error(`Transporter '${transporterName}' not found`);
      }

      // Send email
      const info = await transporter.sendMail(mailOptions);
      
      const processingTime = Date.now() - startTime;
      
      // Log successful email
      await this.logService.logEmailSuccess(logId, {
        messageId: info.messageId,
        response: info.response,
        processingTime,
        transporter: transporterName
      });

      console.log(`✅ Email sent successfully:`, {
        id: emailData.id,
        messageId: info.messageId,
        to: emailData.to,
        subject: emailData.subject,
        processingTime: `${processingTime}ms`
      });

      return {
        success: true,
        messageId: info.messageId,
        logId,
        processingTime
      };

    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      // Log failed email
      if (logId) {
        await this.logService.logEmailFailure(logId, {
          error: error.message,
          code: error.code,
          processingTime,
          stack: error.stack
        });
      }

      console.error(`❌ Email sending failed:`, {
        id: emailData.id,
        to: emailData.to,
        subject: emailData.subject,
        error: error.message,
        processingTime: `${processingTime}ms`
      });

      throw error;
    }
  }

  async sendBulkEmails(emailList) {
    const results = [];
    
    for (const emailData of emailList) {
      try {
        const result = await this.sendEmail(emailData);
        results.push({ success: true, ...result });
      } catch (error) {
        results.push({ 
          success: false, 
          error: error.message,
          emailData: {
            id: emailData.id,
            to: emailData.to,
            subject: emailData.subject
          }
        });
      }
    }

    return results;
  }

  async verifyTransporter(name = 'default') {
    try {
      const transporter = this.transporters.get(name);
      if (!transporter) {
        throw new Error(`Transporter '${name}' not found`);
      }
      
      await transporter.verify();
      console.log(`✅ Transporter '${name}' verified successfully`);
      return true;
    } catch (error) {
      console.error(`❌ Transporter '${name}' verification failed:`, error);
      return false;
    }
  }

  async getTransporterStatus() {
    const status = {};
    
    for (const [name, transporter] of this.transporters) {
      try {
        await transporter.verify();
        status[name] = { status: 'connected', verified: true };
      } catch (error) {
        status[name] = { 
          status: 'disconnected', 
          verified: false, 
          error: error.message 
        };
      }
    }
    
    return status;
  }

  // Method untuk mengirim email dengan template
  async sendTemplateEmail(templateData) {
    const emailData = {
      ...templateData,
      html: await this.renderTemplate(templateData.template, templateData.data)
    };
    
    return await this.sendEmail(emailData);
  }

  async renderTemplate(templateName, data) {
    // Simple template rendering - bisa diganti dengan template engine yang lebih advanced
    let template = templateName;
    
    for (const [key, value] of Object.entries(data)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      template = template.replace(regex, value);
    }
    
    return template;
  }
}

module.exports = EmailService;
