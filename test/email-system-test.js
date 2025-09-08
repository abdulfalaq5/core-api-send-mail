#!/usr/bin/env node

/**
 * Test script untuk API Send Mail System
 * Script ini akan menguji berbagai fungsi dari sistem email
 */

require('dotenv').config();
const axios = require('axios');
const EmailClient = require('./examples/emailClient');

class EmailSystemTester {
  constructor() {
    this.apiUrl = process.env.EMAIL_API_URL || 'http://localhost:3000';
    this.testResults = [];
  }

  async runAllTests() {
    console.log('🧪 Starting Email System Tests...\n');

    try {
      // Test 1: API Health Check
      await this.testApiHealth();

      // Test 2: Service Status
      await this.testServiceStatus();

      // Test 3: Send Test Email via API
      await this.testSendEmailViaAPI();

      // Test 4: Queue Email via API
      await this.testQueueEmailViaAPI();

      // Test 5: Get Email Logs
      await this.testGetEmailLogs();

      // Test 6: Get Email Statistics
      await this.testGetEmailStats();

      // Test 7: Send Email via RabbitMQ
      await this.testSendEmailViaRabbitMQ();

      // Test 8: Send Bulk Emails
      await this.testSendBulkEmails();

      // Test 9: Send Email with Attachments
      await this.testSendEmailWithAttachments();

      // Test 10: Send Template Email
      await this.testSendTemplateEmail();

      // Print results
      this.printTestResults();

    } catch (error) {
      console.error('❌ Test suite failed:', error);
      process.exit(1);
    }
  }

  async testApiHealth() {
    console.log('🔍 Testing API Health...');
    
    try {
      const response = await axios.get(`${this.apiUrl}/api/v1/email/status`);
      
      if (response.status === 200) {
        this.addTestResult('API Health Check', true, 'API is responding');
      } else {
        this.addTestResult('API Health Check', false, `Unexpected status: ${response.status}`);
      }
    } catch (error) {
      this.addTestResult('API Health Check', false, error.message);
    }
  }

  async testServiceStatus() {
    console.log('📊 Testing Service Status...');
    
    try {
      const response = await axios.get(`${this.apiUrl}/api/v1/email/status`);
      
      if (response.data.success) {
        const { transporters, queue } = response.data.data;
        
        let statusMessage = `Transporters: ${Object.keys(transporters).length}, Queue Connected: ${queue.isConnected}`;
        
        this.addTestResult('Service Status', true, statusMessage);
      } else {
        this.addTestResult('Service Status', false, 'Service status check failed');
      }
    } catch (error) {
      this.addTestResult('Service Status', false, error.message);
    }
  }

  async testSendEmailViaAPI() {
    console.log('📧 Testing Send Email via API...');
    
    try {
      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER, // Send to self for testing
        subject: 'Test Email via API',
        html: '<h1>Test Email</h1><p>This is a test email sent via API.</p>',
        text: 'Test Email - This is a test email sent via API.'
      };

      const response = await axios.post(`${this.apiUrl}/api/v1/email/send`, testEmail);
      
      if (response.data.success) {
        this.addTestResult('Send Email via API', true, `Message ID: ${response.data.data.messageId}`);
      } else {
        this.addTestResult('Send Email via API', false, 'Email sending failed');
      }
    } catch (error) {
      this.addTestResult('Send Email via API', false, error.message);
    }
  }

  async testQueueEmailViaAPI() {
    console.log('📬 Testing Queue Email via API...');
    
    try {
      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER,
        subject: 'Test Queued Email via API',
        html: '<h1>Queued Email</h1><p>This email was queued via API.</p>',
        priority: 'normal'
      };

      const response = await axios.post(`${this.apiUrl}/api/v1/email/queue`, testEmail);
      
      if (response.data.success) {
        this.addTestResult('Queue Email via API', true, `Message ID: ${response.data.data.messageId}`);
      } else {
        this.addTestResult('Queue Email via API', false, 'Email queuing failed');
      }
    } catch (error) {
      this.addTestResult('Queue Email via API', false, error.message);
    }
  }

  async testGetEmailLogs() {
    console.log('📋 Testing Get Email Logs...');
    
    try {
      const response = await axios.get(`${this.apiUrl}/api/v1/email/logs?limit=5`);
      
      if (response.data.success) {
        const logs = response.data.data.logs;
        this.addTestResult('Get Email Logs', true, `Retrieved ${logs.length} logs`);
      } else {
        this.addTestResult('Get Email Logs', false, 'Failed to retrieve logs');
      }
    } catch (error) {
      this.addTestResult('Get Email Logs', false, error.message);
    }
  }

  async testGetEmailStats() {
    console.log('📈 Testing Get Email Statistics...');
    
    try {
      const response = await axios.get(`${this.apiUrl}/api/v1/email/stats`);
      
      if (response.data.success) {
        const stats = response.data.data;
        this.addTestResult('Get Email Statistics', true, `Total: ${stats.total}, Sent: ${stats.by_status.sent || 0}`);
      } else {
        this.addTestResult('Get Email Statistics', false, 'Failed to get statistics');
      }
    } catch (error) {
      this.addTestResult('Get Email Statistics', false, error.message);
    }
  }

  async testSendEmailViaRabbitMQ() {
    console.log('🐰 Testing Send Email via RabbitMQ...');
    
    try {
      const emailClient = new EmailClient({
        rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
        apiUrl: this.apiUrl
      });

      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER,
        subject: 'Test Email via RabbitMQ',
        html: '<h1>RabbitMQ Test</h1><p>This email was sent via RabbitMQ queue.</p>'
      };

      const result = await emailClient.sendEmailViaQueue(testEmail);
      
      if (result.success) {
        this.addTestResult('Send Email via RabbitMQ', true, `Message ID: ${result.messageId}`);
      } else {
        this.addTestResult('Send Email via RabbitMQ', false, 'RabbitMQ email failed');
      }

      await emailClient.close();
    } catch (error) {
      this.addTestResult('Send Email via RabbitMQ', false, error.message);
    }
  }

  async testSendBulkEmails() {
    console.log('📦 Testing Send Bulk Emails...');
    
    try {
      const emailClient = new EmailClient({
        rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
        apiUrl: this.apiUrl
      });

      const emailList = [
        {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.SMTP_USER,
          subject: 'Bulk Email Test 1',
          html: '<h1>Bulk Test 1</h1><p>This is the first bulk email.</p>'
        },
        {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.SMTP_USER,
          subject: 'Bulk Email Test 2',
          html: '<h1>Bulk Test 2</h1><p>This is the second bulk email.</p>'
        }
      ];

      const results = await emailClient.sendBulkEmails(emailList, 'api');
      const successCount = results.filter(r => r.success).length;
      
      this.addTestResult('Send Bulk Emails', true, `${successCount}/${results.length} emails sent successfully`);
      
      await emailClient.close();
    } catch (error) {
      this.addTestResult('Send Bulk Emails', false, error.message);
    }
  }

  async testSendEmailWithAttachments() {
    console.log('📎 Testing Send Email with Attachments...');
    
    try {
      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER,
        subject: 'Test Email with Attachments',
        html: '<h1>Email with Attachments</h1><p>This email has attachments.</p>',
        attachments: [
          {
            filename: 'test.txt',
            content: 'This is a test attachment content.',
            contentType: 'text/plain'
          }
        ]
      };

      const response = await axios.post(`${this.apiUrl}/api/v1/email/send`, testEmail);
      
      if (response.data.success) {
        this.addTestResult('Send Email with Attachments', true, `Message ID: ${response.data.data.messageId}`);
      } else {
        this.addTestResult('Send Email with Attachments', false, 'Email with attachments failed');
      }
    } catch (error) {
      this.addTestResult('Send Email with Attachments', false, error.message);
    }
  }

  async testSendTemplateEmail() {
    console.log('📝 Testing Send Template Email...');
    
    try {
      const emailClient = new EmailClient({
        rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
        apiUrl: this.apiUrl
      });

      const templateData = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER,
        subject: 'Template Email Test for {{name}}',
        template: `
          <h1>Hello {{name}}!</h1>
          <p>Welcome to {{companyName}}!</p>
          <p>Your account has been created successfully.</p>
          <p>Best regards,<br>{{companyName}} Team</p>
        `,
        data: {
          name: 'Test User',
          companyName: 'Your Company'
        }
      };

      const result = await emailClient.sendTemplateEmail(templateData);
      
      if (result.success) {
        this.addTestResult('Send Template Email', true, `Template email sent successfully`);
      } else {
        this.addTestResult('Send Template Email', false, 'Template email failed');
      }

      await emailClient.close();
    } catch (error) {
      this.addTestResult('Send Template Email', false, error.message);
    }
  }

  addTestResult(testName, success, message) {
    this.testResults.push({
      name: testName,
      success,
      message,
      timestamp: new Date().toISOString()
    });
  }

  printTestResults() {
    console.log('\n📊 Test Results Summary:');
    console.log('='.repeat(50));
    
    let passedTests = 0;
    let totalTests = this.testResults.length;
    
    this.testResults.forEach((result, index) => {
      const status = result.success ? '✅ PASS' : '❌ FAIL';
      console.log(`${index + 1}. ${result.name}: ${status}`);
      console.log(`   ${result.message}`);
      console.log('');
      
      if (result.success) passedTests++;
    });
    
    console.log('='.repeat(50));
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 All tests passed! Email system is working correctly.');
    } else {
      console.log('\n⚠️  Some tests failed. Please check the configuration and try again.');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new EmailSystemTester();
  tester.runAllTests();
}

module.exports = EmailSystemTester;
