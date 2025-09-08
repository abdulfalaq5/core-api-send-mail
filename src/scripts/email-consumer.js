#!/usr/bin/env node

require('dotenv').config();
const EmailConsumer = require('../consumers/emailConsumer');

class EmailConsumerRunner {
  constructor() {
    this.consumer = new EmailConsumer();
    this.isShuttingDown = false;
  }

  async start() {
    try {
      console.log('🚀 Starting Email Consumer Runner...');
      console.log('Environment:', process.env.NODE_ENV || 'development');
      
      // Setup graceful shutdown
      this.setupGracefulShutdown();
      
      // Start the consumer
      await this.consumer.start();
      
      console.log('✅ Email Consumer Runner is running...');
      console.log('Press Ctrl+C to stop');
      
      // Keep the process running
      setInterval(() => {
        if (!this.isShuttingDown) {
          console.log('💓 Email Consumer heartbeat...');
        }
      }, 30000); // Every 30 seconds
      
    } catch (error) {
      console.error('❌ Failed to start Email Consumer Runner:', error);
      process.exit(1);
    }
  }

  setupGracefulShutdown() {
    const shutdown = async (signal) => {
      if (this.isShuttingDown) return;
      
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      this.isShuttingDown = true;
      
      try {
        await this.consumer.stop();
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      shutdown('uncaughtException');
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown('unhandledRejection');
    });
  }

  async getStatus() {
    try {
      const status = await this.consumer.getStatus();
      console.log('📊 Email Consumer Status:', JSON.stringify(status, null, 2));
      return status;
    } catch (error) {
      console.error('❌ Error getting status:', error);
      throw error;
    }
  }

  async sendTestEmail() {
    try {
      console.log('📧 Sending test email...');
      const result = await this.consumer.sendTestEmail();
      console.log('✅ Test email result:', result);
      return result;
    } catch (error) {
      console.error('❌ Test email failed:', error);
      throw error;
    }
  }
}

// Command line interface
const runner = new EmailConsumerRunner();

// Handle command line arguments
const command = process.argv[2];

switch (command) {
  case 'status':
    runner.getStatus();
    break;
  case 'test':
    runner.sendTestEmail();
    break;
  case 'start':
  default:
    runner.start();
    break;
}

module.exports = EmailConsumerRunner;
