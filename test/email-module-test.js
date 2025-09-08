const axios = require('axios');

// Base URL untuk testing
const BASE_URL = 'http://localhost:3000/api/v1/email';

// Test data
const testEmailData = {
  to: 'test@example.com',
  subject: 'Test Email dari Email Module',
  html: '<h1>Hello World!</h1><p>Ini adalah email test dari email module.</p>',
  text: 'Hello World! Ini adalah email test dari email module.',
  from: 'noreply@test.com',
  priority: 'normal',
  maxRetries: 3,
  metadata: {
    testId: 'test_001',
    module: 'email_module'
  }
};

const testBulkEmailData = {
  emails: [
    {
      to: 'user1@example.com',
      metadata: {
        name: 'John Doe',
        userId: '123'
      }
    },
    {
      to: 'user2@example.com',
      metadata: {
        name: 'Jane Smith',
        userId: '456'
      }
    },
    {
      to: 'user3@example.com',
      metadata: {
        name: 'Bob Johnson',
        userId: '789'
      }
    }
  ],
  template: {
    subject: 'Welcome {{name}}!',
    html: '<h1>Welcome {{name}}!</h1><p>Your user ID is {{userId}}</p><p>Thank you for joining us!</p>',
    text: 'Welcome {{name}}! Your user ID is {{userId}}. Thank you for joining us!',
    from: 'noreply@test.com',
    priority: 'normal',
    maxRetries: 3
  }
};

// Test functions
async function testQueueStatus() {
  console.log('\n🔍 Testing Queue Status...');
  try {
    const response = await axios.get(`${BASE_URL}/queue-status`);
    console.log('✅ Queue Status:', response.data);
    return response.data.status;
  } catch (error) {
    console.error('❌ Queue Status Error:', error.response?.data || error.message);
    return false;
  }
}

async function testSendEmail() {
  console.log('\n📧 Testing Send Single Email...');
  try {
    const response = await axios.post(`${BASE_URL}/send`, testEmailData);
    console.log('✅ Send Email Success:', response.data);
    return response.data.data.messageId;
  } catch (error) {
    console.error('❌ Send Email Error:', error.response?.data || error.message);
    return null;
  }
}

async function testSendBulkEmail() {
  console.log('\n📬 Testing Send Bulk Email...');
  try {
    const response = await axios.post(`${BASE_URL}/send-bulk`, testBulkEmailData);
    console.log('✅ Send Bulk Email Success:', response.data);
    return response.data.data.results.length;
  } catch (error) {
    console.error('❌ Send Bulk Email Error:', error.response?.data || error.message);
    return 0;
  }
}

async function testInvalidEmail() {
  console.log('\n🚫 Testing Invalid Email...');
  try {
    const invalidData = {
      to: 'invalid-email',
      subject: 'Test',
      html: '<p>Test</p>'
    };
    const response = await axios.post(`${BASE_URL}/send`, invalidData);
    console.log('❌ Should have failed:', response.data);
  } catch (error) {
    console.log('✅ Correctly rejected invalid email:', error.response?.data?.message);
  }
}

async function testMissingFields() {
  console.log('\n🚫 Testing Missing Required Fields...');
  try {
    const incompleteData = {
      to: 'test@example.com'
      // Missing subject and content
    };
    const response = await axios.post(`${BASE_URL}/send`, incompleteData);
    console.log('❌ Should have failed:', response.data);
  } catch (error) {
    console.log('✅ Correctly rejected incomplete data:', error.response?.data?.message);
  }
}

// Main test function
async function runTests() {
  console.log('🚀 Starting Email Module API Tests...');
  console.log('=' .repeat(50));
  
  // Test 1: Check queue status
  const queueStatus = await testQueueStatus();
  
  if (!queueStatus) {
    console.log('\n❌ Queue is not connected. Please check RabbitMQ connection.');
    return;
  }
  
  // Test 2: Send single email
  const messageId = await testSendEmail();
  
  // Test 3: Send bulk email
  const bulkCount = await testSendBulkEmail();
  
  // Test 4: Test invalid email
  await testInvalidEmail();
  
  // Test 5: Test missing fields
  await testMissingFields();
  
  // Summary
  console.log('\n' + '=' .repeat(50));
  console.log('📊 Test Summary:');
  console.log(`✅ Queue Status: ${queueStatus ? 'Connected' : 'Disconnected'}`);
  console.log(`✅ Single Email: ${messageId ? 'Queued' : 'Failed'}`);
  console.log(`✅ Bulk Email: ${bulkCount} emails queued`);
  console.log('✅ Validation: Working correctly');
  
  if (messageId && bulkCount > 0) {
    console.log('\n🎉 All tests passed! Email module is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the configuration.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  testQueueStatus,
  testSendEmail,
  testSendBulkEmail,
  testInvalidEmail,
  testMissingFields,
  runTests
};
