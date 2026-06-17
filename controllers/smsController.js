'use strict';

const CustomerModel                          = require('../models/customerModel');
const SmsModel                               = require('../models/smsModel');
const { sendPromotion, sendWofReminder, sendRegoReminder } = require('../services/smsService');

const SmsController = {

  async showPromo(req, res) {
    try {
      const [customers, logs, total] = await Promise.all([
        CustomerModel.getAllWithVehicles(),
        SmsModel.getAll({ limit: 20 }),
        SmsModel.countAll()
      ]);
      res.render('sms/promotions', {
        title:     'SMS',
        customers,
        logs,
        total,
        userName:  req.session.userName,
        errors:    req.flash('error'),
        success:   req.flash('success')
      });
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to load SMS page.');
      res.redirect('/dashboard');
    }
  },

  async sendPromo(req, res) {
    const { message, customer_ids } = req.body;

    if (!message || !message.trim()) {
      req.flash('error', 'Message cannot be empty.');
      return res.redirect('/sms/promotions');
    }

    const ids = Array.isArray(customer_ids)
      ? customer_ids
      : customer_ids ? [customer_ids] : [];

    if (ids.length === 0) {
      req.flash('error', 'Please select at least one customer.');
      return res.redirect('/sms/promotions');
    }

    try {
      // Load customers to get phone numbers
      const customerList = await Promise.all(ids.map(id => CustomerModel.getById(id)));
      const valid        = customerList.filter(Boolean);
      const phones       = valid.map(c => c.phone);
      const custIds      = valid.map(c => c.id);

      const results = await sendPromotion({ phones, message: message.trim(), customer_ids: custIds });
      const sent    = results.filter(r => r.status === 'sent').length;
      const failed  = results.filter(r => r.status === 'failed').length;

      req.flash('success', `Sent ${sent} message(s) successfully.${failed > 0 ? ` ${failed} failed.` : ''}`);
      return res.redirect('/sms/promotions');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to send SMS. Please check Twilio credentials.');
      return res.redirect('/sms/promotions');
    }
  },

  // Manual trigger — send WOF/REGO reminder for a specific vehicle
  async sendManualReminder(req, res) {
    const { vehicle_id, reminder_type } = req.body;

    try {
      const VehicleModel = require('../models/vehicleModel');
      const vehicle = await VehicleModel.getById(vehicle_id);

      if (!vehicle) {
        req.flash('error', 'Vehicle not found.');
        return res.redirect('/vehicles');
      }

      const customer = {
        id:         vehicle.customer_id,
        first_name: vehicle.first_name,
        last_name:  vehicle.last_name,
        phone:      vehicle.phone
      };

      if (reminder_type === 'wof') {
        await sendWofReminder({ customer, vehicle });
        req.flash('success', `WOF reminder sent to ${customer.first_name} ${customer.last_name}.`);
      } else {
        await sendRegoReminder({ customer, vehicle });
        req.flash('success', `REGO reminder sent to ${customer.first_name} ${customer.last_name}.`);
      }

      return res.redirect('/vehicles');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to send reminder.');
      return res.redirect('/vehicles');
    }
  }
};

module.exports = SmsController;
