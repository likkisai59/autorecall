'use strict';

const db = require('../config/db');

const SmsModel = {

  async create({ customer_id, vehicle_id, phone_number, message, sms_type, status, twilio_sid }) {
    const result = await db.query(
      `INSERT INTO sms_logs
         (customer_id, vehicle_id, phone_number, message, sms_type, status, twilio_sid)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        customer_id || null,
        vehicle_id  || null,
        phone_number, message, sms_type,
        status || 'sent',
        twilio_sid || null
      ]
    );
    return result.rows[0];
  },

  async getAll({ limit = 50, offset = 0 } = {}) {
    const result = await db.query(
      `SELECT l.*, c.first_name, c.last_name, v.rego_plate
       FROM sms_logs l
       LEFT JOIN customers c ON c.id = l.customer_id
       LEFT JOIN vehicles  v ON v.id = l.vehicle_id
       ORDER BY l.sent_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  },

  async countAll() {
    const result = await db.query(`SELECT COUNT(*) FROM sms_logs`);
    return parseInt(result.rows[0].count, 10);
  }
};

module.exports = SmsModel;
