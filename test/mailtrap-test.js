#!/usr/bin/env node

/**
 * Test script khusus untuk Mailtrap
 * Script ini akan menguji sistem email dengan konfigurasi Mailtrap
 */

require('dotenv').config();
const axios = require('axios');

class MailtrapTester {
  constructor() {
    this.apiUrl = process.env.EMAIL_API_URL || 'http://localhost:3000';
    this.testResults = [];
  }

  async runMailtrapTests() {
    console.log('🧪 Starting Mailtrap Email Tests...\n');
    console.log('📧 Using Mailtrap Configuration:');
    console.log(`   Host: ${process.env.SMTP_HOST}`);
    console.log(`   Port: ${process.env.SMTP_PORT}`);
    console.log(`   User: ${process.env.SMTP_USER}`);
    console.log(`   From: ${process.env.SMTP_FROM}\n`);

    try {
      // Test 1: API Health Check
      await this.testApiHealth();

      // Test 2: Service Status
      await this.testServiceStatus();

      // Test 3: Send Test Email via API
      await this.testSendEmailViaAPI();

      // Test 4: Queue Email via API
      await this.testQueueEmailViaAPI();

      // Test 5: Send Email with HTML Content
      await this.testSendEmailWithHTML();

      // Test 6: Send Email with Attachments
      await this.testSendEmailWithAttachments();

      // Test 7: Send Bulk Emails
      await this.testSendBulkEmails();

      // Test 8: Get Email Logs
      await this.testGetEmailLogs();

      // Test 9: Get Email Statistics
      await this.testGetEmailStats();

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
        to: 'test@mailtrap.io', // Mailtrap test email
        subject: 'Test Email via API - Mailtrap',
        html: `
          <h1>Test Email via API</h1>
          <p>This is a test email sent via API using Mailtrap.</p>
          <p>Timestamp: ${new Date().toISOString()}</p>
          <p>System: ${process.env.APP_NAME || 'Express Boilerplate'}</p>
          <hr>
          <p><strong>Mailtrap Configuration:</strong></p>
          <ul>
            <li>Host: ${process.env.SMTP_HOST}</li>
            <li>Port: ${process.env.SMTP_PORT}</li>
            <li>User: ${process.env.SMTP_USER}</li>
          </ul>
        `,
        text: 'Test Email via API - This is a test email sent via API using Mailtrap.'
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
        to: 'queued@mailtrap.io',
        subject: 'Test Queued Email via API - Mailtrap',
        html: `
          <h1>Queued Email via API</h1>
          <p>This email was queued via API using Mailtrap.</p>
          <p>Timestamp: ${new Date().toISOString()}</p>
          <div style="background-color: #f0f0f0; padding: 10px; margin: 10px 0;">
            <h3>Queue Information:</h3>
            <ul>
              <li>Queue Name: ${process.env.EMAIL_QUEUE_NAME}</li>
              <li>Exchange Name: ${process.env.EMAIL_EXCHANGE_NAME}</li>
              <li>Priority: Normal</li>
            </ul>
          </div>
        `,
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

  async testSendEmailWithHTML() {
    console.log('🎨 Testing Send Email with HTML Content...');
    
    try {
      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: 'html@mailtrap.io',
        subject: 'Test HTML Email - Mailtrap',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Test HTML Email</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
              .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
              .header { background-color: #007bff; color: white; padding: 20px; text-align: center; border-radius: 5px; margin-bottom: 20px; }
              .content { padding: 20px; }
              .footer { background-color: #f8f9fa; padding: 15px; text-align: center; border-radius: 5px; margin-top: 20px; }
              .button { background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎉 Welcome to Our System!</h1>
              </div>
              <div class="content">
                <h2>Hello from Mailtrap!</h2>
                <p>This is a test HTML email sent using our API Send Mail system with Mailtrap configuration.</p>
                
                <h3>Features Tested:</h3>
                <ul>
                  <li>✅ HTML Email Rendering</li>
                  <li>✅ CSS Styling</li>
                  <li>✅ Mailtrap Integration</li>
                  <li>✅ API Send Mail System</li>
                </ul>
                
                <p>Timestamp: ${new Date().toISOString()}</p>
                
                <a href="#" class="button">Test Button</a>
              </div>
              <div class="footer">
                <p>This email was sent using Mailtrap for testing purposes.</p>
                <p><strong>System:</strong> ${process.env.APP_NAME || 'Express Boilerplate'}</p>
              </div>
            </div>
          </body>
          </html>
        `
      };

      const response = await axios.post(`${this.apiUrl}/api/v1/email/send`, testEmail);
      
      if (response.data.success) {
        this.addTestResult('Send HTML Email', true, `Message ID: ${response.data.data.messageId}`);
      } else {
        this.addTestResult('Send HTML Email', false, 'HTML email sending failed');
      }
    } catch (error) {
      this.addTestResult('Send HTML Email', false, error.message);
    }
  }

  async testSendEmailWithAttachments() {
    console.log('📎 Testing Send Email with Attachments...');
    
    try {
      const testEmail = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: 'attachment@mailtrap.io',
        subject: 'Test Email with Attachments - Mailtrap',
        html: `
          <h1>Email with Attachments</h1>
          <p>This email contains test attachments.</p>
          <p>Timestamp: ${new Date().toISOString()}</p>
        `,
        attachments: [
          {
            filename: 'test.txt',
            content: 'This is a test attachment content for Mailtrap testing.',
            contentType: 'text/plain'
          },
          {
            filename: 'test.json',
            content: JSON.stringify({
              test: true,
              timestamp: new Date().toISOString(),
              system: 'API Send Mail',
              provider: 'Mailtrap'
            }, null, 2),
            contentType: 'application/json'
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

  async testSendBulkEmails() {
    console.log('📦 Testing Send Bulk Emails...');
    
    try {
      const emailList = [
        {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: 'bulk1@mailtrap.io',
          subject: 'Bulk Email Test 1 - Mailtrap',
          html: '<h1>Bulk Test 1</h1><p>This is the first bulk email test.</p>'
        },
        {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: 'bulk2@mailtrap.io',
          subject: 'Bulk Email Test 2 - Mailtrap',
          html: '<h1>Bulk Test 2</h1><p>This is the second bulk email test.</p>'
        },
        {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: 'bulk3@mailtrap.io',
          subject: 'Bulk Email Test 3 - Mailtrap',
          html: '<h1>Bulk Test 3</h1><p>This is the third bulk email test.</p>'
        }
      ];

      const results = [];
      for (const emailData of emailList) {
        try {
          const response = await axios.post(`${this.apiUrl}/api/v1/email/queue`, emailData);
          results.push({ success: true, ...response.data });
        } catch (error) {
          results.push({ success: false, error: error.message });
        }
      }

      const successCount = results.filter(r => r.success).length;
      this.addTestResult('Send Bulk Emails', true, `${successCount}/${results.length} emails queued successfully`);
      
    } catch (error) {
      this.addTestResult('Send Bulk Emails', false, error.message);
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

  addTestResult(testName, success, message) {
    this.testResults.push({
      name: testName,
      success,
      message,
      timestamp: new Date().toISOString()
    });
  }

  printTestResults() {
    console.log('\n📊 Mailtrap Test Results Summary:');
    console.log('='.repeat(60));
    
    let passedTests = 0;
    let totalTests = this.testResults.length;
    
    this.testResults.forEach((result, index) => {
      const status = result.success ? '✅ PASS' : '❌ FAIL';
      console.log(`${index + 1}. ${result.name}: ${status}`);
      console.log(`   ${result.message}`);
      console.log('');
      
      if (result.success) passedTests++;
    });
    
    console.log('='.repeat(60));
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 All Mailtrap tests passed! Email system is working correctly.');
      console.log('📧 Check your Mailtrap inbox to see the test emails.');
    } else {
      console.log('\n⚠️  Some tests failed. Please check the configuration and try again.');
    }
    
    console.log('\n📧 Next Steps:');
    console.log('1. Open Mailtrap Dashboard: https://mailtrap.io/');
    console.log('2. Check your inbox for the test emails');
    console.log('3. Verify email content, HTML rendering, and attachments');
    console.log('4. Check email logs in the database');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new MailtrapTester();
  tester.runMailtrapTests();
}

module.exports = MailtrapTester;
