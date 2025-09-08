const { Router } = require('express')
const {
  sendEmail,
  sendBulkEmail,
  getQueueStatus
} = require('./handler')
const {
  sendEmailValidation,
  sendBulkEmailValidation
} = require('./validation')

const router = Router()

/**
 * @description Send single email via queue
 * @route POST /send
 * @access Public
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML content (optional if text provided)
 * @param {string} text - Plain text content (optional if html provided)
 * @param {string} from - Sender email address (optional)
 * @param {Array} cc - CC recipients (optional)
 * @param {Array} bcc - BCC recipients (optional)
 * @param {Array} attachments - Email attachments (optional)
 * @param {string} priority - Email priority: low, normal, high (optional)
 * @param {number} maxRetries - Maximum retry attempts (optional)
 * @param {Object} metadata - Additional metadata (optional)
 * @returns {Object} Response with messageId and status
 */
router.post('/send', sendEmailValidation, sendEmail)

/**
 * @description Send bulk emails via queue
 * @route POST /send-bulk
 * @access Public
 * @param {Array} emails - Array of email objects
 * @param {Object} template - Email template with common fields
 * @returns {Object} Response with processing results
 */
router.post('/send-bulk', sendBulkEmailValidation, sendBulkEmail)

/**
 * @description Get email queue status
 * @route GET /queue-status
 * @access Public
 * @returns {Object} Response with queue connection status
 */
router.get('/queue-status', getQueueStatus)

module.exports = router
