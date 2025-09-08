/**
 * Email Handler Module
 * 
 * @param {*} lang this is for consistent with other language message
 * @param {*} repository this is repository for postgres definition
 * @param {*} req express request you can see with console.log(req)
 * @param {*} res express response you can see with console.log(req)
 * @param {*} requestHttp if request condition is and operator, you can use this
 * @return {JSON}
 */

const EmailQueueService = require('../../services/emailQueueService')
const { baseResponse } = require('../../utils')

// Initialize email queue service
const emailQueueService = new EmailQueueService()

/**
 * Send email via queue
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {JSON} Response with success/failure status
 */
const sendEmail = async (req, res) => {
  try {
    const emailData = req.body
    
    // Validate required fields
    if (!emailData.to || !emailData.subject || (!emailData.html && !emailData.text)) {
      return baseResponse(res, {
        status: false,
        message: 'Missing required fields: to, subject, and (html or text)',
        data: null
      }, 400)
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(emailData.to)) {
      return baseResponse(res, {
        status: false,
        message: 'Invalid email format for recipient',
        data: null
      }, 400)
    }

    // Validate CC and BCC if provided
    if (emailData.cc && Array.isArray(emailData.cc)) {
      for (const email of emailData.cc) {
        if (!emailRegex.test(email)) {
          return baseResponse(res, {
            status: false,
            message: `Invalid email format in CC: ${email}`,
            data: null
          }, 400)
        }
      }
    }

    if (emailData.bcc && Array.isArray(emailData.bcc)) {
      for (const email of emailData.bcc) {
        if (!emailRegex.test(email)) {
          return baseResponse(res, {
            status: false,
            message: `Invalid email format in BCC: ${email}`,
            data: null
          }, 400)
        }
      }
    }

    // Prepare email data for queue
    const queueEmailData = {
      from: emailData.from || process.env.SMTP_FROM || 'noreply@yourdomain.com',
      to: emailData.to,
      cc: emailData.cc || [],
      bcc: emailData.bcc || [],
      subject: emailData.subject,
      html: emailData.html || '',
      text: emailData.text || '',
      attachments: emailData.attachments || [],
      priority: emailData.priority || 'normal',
      maxRetries: emailData.maxRetries || 3,
      metadata: emailData.metadata || {}
    }

    // Add to queue
    const result = await emailQueueService.publishEmail(queueEmailData)
    
    console.log('Email queued successfully', {
      messageId: result.messageId,
      to: emailData.to,
      subject: emailData.subject,
      timestamp: new Date().toISOString()
    })

    return baseResponse(res, {
      status: true,
      message: 'Email successfully queued for sending',
      data: {
        messageId: result.messageId,
        status: 'queued',
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error queuing email:', {
      error: error.message,
      stack: error.stack,
      body: req.body,
      timestamp: new Date().toISOString()
    })

    return baseResponse(res, {
      status: false,
      message: 'Failed to queue email',
      data: null,
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    }, 500)
  }
}

/**
 * Send bulk emails via queue
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {JSON} Response with success/failure status
 */
const sendBulkEmail = async (req, res) => {
  try {
    const { emails, template } = req.body
    
    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return baseResponse(res, {
        status: false,
        message: 'Emails array is required and must not be empty',
        data: null
      }, 400)
    }

    if (!template || (!template.subject && !template.html && !template.text)) {
      return baseResponse(res, {
        status: false,
        message: 'Template with subject and (html or text) is required',
        data: null
      }, 400)
    }

    const results = []
    const errors = []

    // Process each email
    for (let i = 0; i < emails.length; i++) {
      try {
        const emailData = emails[i]
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(emailData.to)) {
          errors.push({
            index: i,
            email: emailData.to,
            error: 'Invalid email format'
          })
          continue
        }

        // Prepare email data for queue
        const queueEmailData = {
          from: emailData.from || template.from || process.env.SMTP_FROM || 'noreply@yourdomain.com',
          to: emailData.to,
          cc: emailData.cc || template.cc || [],
          bcc: emailData.bcc || template.bcc || [],
          subject: template.subject,
          html: template.html || '',
          text: template.text || '',
          attachments: emailData.attachments || template.attachments || [],
          priority: emailData.priority || template.priority || 'normal',
          maxRetries: emailData.maxRetries || template.maxRetries || 3,
          metadata: {
            ...template.metadata,
            ...emailData.metadata,
            bulkEmail: true,
            batchIndex: i
          }
        }

        // Add to queue
        const result = await emailQueueService.publishEmail(queueEmailData)
        results.push({
          index: i,
          email: emailData.to,
          messageId: result.messageId,
          status: 'queued'
        })

      } catch (error) {
        errors.push({
          index: i,
          email: emails[i].to,
          error: error.message
        })
      }
    }

    console.log('Bulk email queued', {
      totalEmails: emails.length,
      successful: results.length,
      failed: errors.length,
      timestamp: new Date().toISOString()
    })

    return baseResponse(res, {
      status: true,
      message: `Bulk email processing completed. ${results.length} emails queued successfully, ${errors.length} failed`,
      data: {
        totalEmails: emails.length,
        successful: results.length,
        failed: errors.length,
        results,
        errors: errors.length > 0 ? errors : undefined
      }
    })

  } catch (error) {
    console.error('Error queuing bulk email:', {
      error: error.message,
      stack: error.stack,
      body: req.body,
      timestamp: new Date().toISOString()
    })

    return baseResponse(res, {
      status: false,
      message: 'Failed to queue bulk email',
      data: null,
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    }, 500)
  }
}

/**
 * Get email queue status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {JSON} Response with queue status
 */
const getQueueStatus = async (req, res) => {
  try {
    return baseResponse(res, {
      status: true,
      message: 'Email queue status retrieved successfully',
      data: {
        isConnected: emailQueueService.isConnected,
        queueName: emailQueueService.queueName,
        exchangeName: emailQueueService.exchangeName,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('Error getting queue status:', {
      error: error.message,
      timestamp: new Date().toISOString()
    })

    return baseResponse(res, {
      status: false,
      message: 'Failed to get queue status',
      data: null,
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    }, 500)
  }
}

module.exports = {
  sendEmail,
  sendBulkEmail,
  getQueueStatus
}
