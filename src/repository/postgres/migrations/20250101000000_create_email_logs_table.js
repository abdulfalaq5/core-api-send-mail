/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('email_logs', function(table) {
    table.increments('id').primary();
    table.string('email_id', 255).notNullable();
    table.string('from_email', 255).notNullable();
    table.text('to_email').notNullable();
    table.text('cc_email').nullable();
    table.text('bcc_email').nullable();
    table.string('subject', 500).notNullable();
    table.text('html_content').nullable();
    table.text('text_content').nullable();
    table.text('attachments').nullable(); // JSON string
    table.enum('priority', ['low', 'normal', 'high']).defaultTo('normal');
    table.enum('status', ['pending', 'sent', 'failed', 'retrying']).defaultTo('pending');
    table.string('message_id', 255).nullable();
    table.text('response').nullable();
    table.string('transporter', 100).nullable();
    table.integer('processing_time').nullable(); // in milliseconds
    table.text('error_message').nullable();
    table.string('error_code', 50).nullable();
    table.text('error_stack').nullable();
    table.timestamp('sent_at').nullable();
    table.timestamp('failed_at').nullable();
    table.timestamps(true, true); // created_at, updated_at
    
    // Indexes for better query performance
    table.index(['email_id']);
    table.index(['status']);
    table.index(['from_email']);
    table.index(['created_at']);
    table.index(['sent_at']);
    table.index(['failed_at']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('email_logs');
};
