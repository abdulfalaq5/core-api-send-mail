const { check } = require('express-validator')
const { validateMiddleware } = require('../../middlewares')
const { lang } = require('../../lang')

/* RULE
  ** More Documentation in here https://express-validator.github.io/docs/
*/

/**
 * Validation for single email send
 */
const sendEmailValidation = [
  check('to')
    .isEmail()
    .withMessage(lang.__('validator.email', { field: 'To' }))
    .notEmpty()
    .withMessage(lang.__('validator.required', { field: 'To' })),
  
  check('subject')
    .isString()
    .withMessage(lang.__('validator.string', { field: 'Subject' }))
    .notEmpty()
    .withMessage(lang.__('validator.required', { field: 'Subject' }))
    .isLength({ min: 1, max: 255 })
    .withMessage('Subject must be between 1 and 255 characters'),
  
  check('html')
    .optional()
    .isString()
    .withMessage(lang.__('validator.string', { field: 'HTML' })),
  
  check('text')
    .optional()
    .isString()
    .withMessage(lang.__('validator.string', { field: 'Text' })),
  
  check('from')
    .optional()
    .isEmail()
    .withMessage(lang.__('validator.email', { field: 'From' })),
  
  check('cc')
    .optional()
    .isArray()
    .withMessage('CC must be an array'),
  
  check('cc.*')
    .optional()
    .isEmail()
    .withMessage('CC must contain valid email addresses'),
  
  check('bcc')
    .optional()
    .isArray()
    .withMessage('BCC must be an array'),
  
  check('bcc.*')
    .optional()
    .isEmail()
    .withMessage('BCC must contain valid email addresses'),
  
  check('attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array'),
  
  check('priority')
    .optional()
    .isIn(['low', 'normal', 'high'])
    .withMessage('Priority must be one of: low, normal, high'),
  
  check('maxRetries')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Max retries must be between 1 and 10'),
  
  check('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be an object'),
  
  // Custom validation to ensure at least one of html or text is provided
  (req, res, next) => {
    if (!req.body.html && !req.body.text) {
      return res.status(400).json({
        status: false,
        message: 'Either HTML or Text content must be provided',
        data: null
      })
    }
    validateMiddleware(req, res, next)
  }
]

/**
 * Validation for bulk email send
 */
const sendBulkEmailValidation = [
  check('emails')
    .isArray({ min: 1 })
    .withMessage('Emails must be a non-empty array'),
  
  check('emails.*.to')
    .isEmail()
    .withMessage('Each email must have a valid "to" address'),
  
  check('emails.*.from')
    .optional()
    .isEmail()
    .withMessage('From field must be a valid email address'),
  
  check('emails.*.cc')
    .optional()
    .isArray()
    .withMessage('CC must be an array'),
  
  check('emails.*.cc.*')
    .optional()
    .isEmail()
    .withMessage('CC must contain valid email addresses'),
  
  check('emails.*.bcc')
    .optional()
    .isArray()
    .withMessage('BCC must be an array'),
  
  check('emails.*.bcc.*')
    .optional()
    .isEmail()
    .withMessage('BCC must contain valid email addresses'),
  
  check('emails.*.attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array'),
  
  check('emails.*.priority')
    .optional()
    .isIn(['low', 'normal', 'high'])
    .withMessage('Priority must be one of: low, normal, high'),
  
  check('emails.*.maxRetries')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Max retries must be between 1 and 10'),
  
  check('emails.*.metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be an object'),
  
  check('template')
    .isObject()
    .withMessage('Template is required'),
  
  check('template.subject')
    .isString()
    .withMessage(lang.__('validator.string', { field: 'Template Subject' }))
    .notEmpty()
    .withMessage(lang.__('validator.required', { field: 'Template Subject' }))
    .isLength({ min: 1, max: 255 })
    .withMessage('Template subject must be between 1 and 255 characters'),
  
  check('template.html')
    .optional()
    .isString()
    .withMessage(lang.__('validator.string', { field: 'Template HTML' })),
  
  check('template.text')
    .optional()
    .isString()
    .withMessage(lang.__('validator.string', { field: 'Template Text' })),
  
  check('template.from')
    .optional()
    .isEmail()
    .withMessage(lang.__('validator.email', { field: 'Template From' })),
  
  check('template.cc')
    .optional()
    .isArray()
    .withMessage('Template CC must be an array'),
  
  check('template.cc.*')
    .optional()
    .isEmail()
    .withMessage('Template CC must contain valid email addresses'),
  
  check('template.bcc')
    .optional()
    .isArray()
    .withMessage('Template BCC must be an array'),
  
  check('template.bcc.*')
    .optional()
    .isEmail()
    .withMessage('Template BCC must contain valid email addresses'),
  
  check('template.attachments')
    .optional()
    .isArray()
    .withMessage('Template attachments must be an array'),
  
  check('template.priority')
    .optional()
    .isIn(['low', 'normal', 'high'])
    .withMessage('Template priority must be one of: low, normal, high'),
  
  check('template.maxRetries')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Template max retries must be between 1 and 10'),
  
  check('template.metadata')
    .optional()
    .isObject()
    .withMessage('Template metadata must be an object'),
  
  // Custom validation to ensure at least one of html or text is provided in template
  (req, res, next) => {
    if (!req.body.template.html && !req.body.template.text) {
      return res.status(400).json({
        status: false,
        message: 'Template must have either HTML or Text content',
        data: null
      })
    }
    validateMiddleware(req, res, next)
  }
]

module.exports = {
  sendEmailValidation,
  sendBulkEmailValidation
}
