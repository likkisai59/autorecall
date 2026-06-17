'use strict';

require('dotenv').config();
const SmsModel = require('../models/smsModel');

const TWILIO_ENABLED = !!(
  process.env.TWILIO_ACCOUNT_SID &&
  process.env.TWILIO_AUTH_TOKEN  &&
  process.env.TWILIO_PHONE_NUMBER &&
  process.env.TWILIO_ACCOUNT_SID !== 'your_twilio_account_sid'
);

const SHOP_NAME = process.env.SHOP_NAME || 'Your Mechanic Shop';

async function sendSms({ to, message, sms_type, customer_id = null, vehicle_id = null }) {
  let status     = 'sent';
  let twilio_sid = null;

  if (!TWILIO_ENABLED) {
    console.log(`📱 [SMS DISABLED] Would send to ${to}: ${message}`);
    status = 'disabled';
  } else {
    try {
      const twilio = require('twilio');
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      const msg    = await client.messages.create({
        body: message, from: process.env.TWILIO_PHONE_NUMBER, to
      });
      twilio_sid = msg.sid;
      console.log(`📱 SMS sent to ${to} SID: ${twilio_sid}`);
    } catch (err) {
      status = 'failed';
      console.error(`❌ SMS failed to ${to}:`, err.message);
    }
  }

  await SmsModel.create({ customer_id, vehicle_id, phone_number: to, message, sms_type, status, twilio_sid });
  return { status, twilio_sid };
}

function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-NZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

async function sendWofReminder({ customer, vehicle }) {
  const message = `Hi ${customer.first_name}, this is ${SHOP_NAME}. Your vehicle ${vehicle.rego_plate} WOF is due on ${formatDate(vehicle.wof_due_date)}. Please call us to book. Thank you!`;
  return sendSms({ to: customer.phone, message, sms_type: 'wof_reminder', customer_id: customer.id, vehicle_id: vehicle.id });
}

async function sendRegoReminder({ customer, vehicle }) {
  const message = `Hi ${customer.first_name}, this is ${SHOP_NAME}. Your vehicle ${vehicle.rego_plate} REGO expires on ${formatDate(vehicle.rego_due_date)}. Please renew before it expires!`;
  return sendSms({ to: customer.phone, message, sms_type: 'rego_reminder', customer_id: customer.id, vehicle_id: vehicle.id });
}

async function sendPromotion({ phones, message, customer_ids = [] }) {
  const results = [];
  for (let i = 0; i < phones.length; i++) {
    const result = await sendSms({ to: phones[i], message, sms_type: 'promotion', customer_id: customer_ids[i] || null });
    results.push({ phone: phones[i], ...result });
  }
  return results;
}

module.exports = { sendWofReminder, sendRegoReminder, sendPromotion, TWILIO_ENABLED };
