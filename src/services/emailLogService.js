const { pgCore } = require('../config/database');
const { EMAIL_STATUS, EMAIL_PRIORITY } = require('../utils/constant');

class EmailLogService {
  constructor() {
    this.db = pgCore;
  }

  async logEmailAttempt(emailData) {
    try {
      const logData = {
        email_id: emailData.id,
        from_email: emailData.from,
        to_email: Array.isArray(emailData.to) ? emailData.to.join(',') : emailData.to,
        cc_email: emailData.cc ? (Array.isArray(emailData.cc) ? emailData.cc.join(',') : emailData.cc) : null,
        bcc_email: emailData.bcc ? (Array.isArray(emailData.bcc) ? emailData.bcc.join(',') : emailData.bcc) : null,
        subject: emailData.subject,
        html_content: emailData.html,
        text_content: emailData.text,
        attachments: emailData.attachments ? JSON.stringify(emailData.attachments) : null,
        priority: emailData.priority || EMAIL_PRIORITY.NORMAL,
        status: EMAIL_STATUS.PENDING,
        created_at: new Date(),
        updated_at: new Date()
      };

      const result = await this.db.table('email_logs').insert(logData).returning('id');
      return result[0].id;
    } catch (error) {
      console.error('Error logging email attempt:', error);
      throw error;
    }
  }

  async logEmailSuccess(logId, successData) {
    try {
      const updateData = {
        status: EMAIL_STATUS.SENT,
        message_id: successData.messageId,
        response: successData.response,
        processing_time: successData.processingTime,
        transporter: successData.transporter,
        sent_at: new Date(),
        updated_at: new Date()
      };

      await this.db.table('email_logs')
        .where('id', logId)
        .update(updateData);

      console.log(`✅ Email log updated for success: ${logId}`);
    } catch (error) {
      console.error('Error logging email success:', error);
      throw error;
    }
  }

  async logEmailFailure(logId, failureData) {
    try {
      const updateData = {
        status: EMAIL_STATUS.FAILED,
        error_message: failureData.error,
        error_code: failureData.code,
        error_stack: failureData.stack,
        processing_time: failureData.processingTime,
        failed_at: new Date(),
        updated_at: new Date()
      };

      await this.db.table('email_logs')
        .where('id', logId)
        .update(updateData);

      console.log(`❌ Email log updated for failure: ${logId}`);
    } catch (error) {
      console.error('Error logging email failure:', error);
      throw error;
    }
  }

  async getEmailLogs(filters = {}) {
    try {
      let query = this.db.table('email_logs').select('*');

      // Apply filters
      if (filters.status) {
        query = query.where('status', filters.status);
      }
      
      if (filters.from_email) {
        query = query.where('from_email', filters.from_email);
      }
      
      if (filters.to_email) {
        query = query.where('to_email', 'like', `%${filters.to_email}%`);
      }
      
      if (filters.date_from) {
        query = query.where('created_at', '>=', filters.date_from);
      }
      
      if (filters.date_to) {
        query = query.where('created_at', '<=', filters.date_to);
      }

      // Order by created_at desc
      query = query.orderBy('created_at', 'desc');

      // Pagination
      if (filters.limit) {
        query = query.limit(filters.limit);
      }
      
      if (filters.offset) {
        query = query.offset(filters.offset);
      }

      const logs = await query;
      
      // Parse attachments JSON
      return logs.map(log => ({
        ...log,
        attachments: log.attachments ? JSON.parse(log.attachments) : null
      }));
    } catch (error) {
      console.error('Error getting email logs:', error);
      throw error;
    }
  }

  async getEmailLogById(logId) {
    try {
      const log = await this.db.table('email_logs')
        .where('id', logId)
        .first();

      if (log && log.attachments) {
        log.attachments = JSON.parse(log.attachments);
      }

      return log;
    } catch (error) {
      console.error('Error getting email log by ID:', error);
      throw error;
    }
  }

  async getEmailStats(filters = {}) {
    try {
      let baseQuery = this.db.table('email_logs');

      // Apply date filters
      if (filters.date_from) {
        baseQuery = baseQuery.where('created_at', '>=', filters.date_from);
      }
      
      if (filters.date_to) {
        baseQuery = baseQuery.where('created_at', '<=', filters.date_to);
      }

      // Get total counts by status
      const stats = await baseQuery
        .select('status')
        .count('* as count')
        .groupBy('status');

      // Get total count
      const totalCount = await baseQuery.count('* as total').first();

      // Get average processing time
      const avgProcessingTime = await baseQuery
        .whereNotNull('processing_time')
        .avg('processing_time as avg_processing_time')
        .first();

      return {
        total: parseInt(totalCount.total),
        by_status: stats.reduce((acc, stat) => {
          acc[stat.status] = parseInt(stat.count);
          return acc;
        }, {}),
        avg_processing_time: avgProcessingTime.avg_processing_time ? 
          parseFloat(avgProcessingTime.avg_processing_time) : 0
      };
    } catch (error) {
      console.error('Error getting email stats:', error);
      throw error;
    }
  }

  async deleteOldLogs(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const deletedCount = await this.db.table('email_logs')
        .where('created_at', '<', cutoffDate)
        .del();

      console.log(`🗑️ Deleted ${deletedCount} old email logs`);
      return deletedCount;
    } catch (error) {
      console.error('Error deleting old logs:', error);
      throw error;
    }
  }
}

module.exports = { EmailLogService };
