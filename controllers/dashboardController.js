'use strict';

const db           = require('../config/db');
const VehicleModel = require('../models/vehicleModel');
const CustomerModel = require('../models/customerModel');
const SmsModel     = require('../models/smsModel');

const DashboardController = {

  async index(req, res) {
    try {
      const [vehicleStats, customerCount, recentSms, upcomingVehicles] = await Promise.all([
        VehicleModel.getStats(),
        db.query('SELECT COUNT(*) FROM customers'),
        SmsModel.getAll({ limit: 5 }),
        db.query(`
          SELECT v.*, c.first_name, c.last_name, c.phone
          FROM vehicles v
          JOIN customers c ON c.id = v.customer_id
          WHERE v.wof_due_date  BETWEEN CURRENT_DATE AND CURRENT_DATE + 30
             OR v.rego_due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 30
          ORDER BY LEAST(
            COALESCE(v.wof_due_date,  '9999-12-31'),
            COALESCE(v.rego_due_date, '9999-12-31')
          )
          LIMIT 10
        `)
      ]);

      res.render('dashboard', {
        title:            'Dashboard',
        userName:         req.session.userName,
        stats:            vehicleStats,
        totalCustomers:   parseInt(customerCount.rows[0].count, 10),
        recentSms,
        upcomingVehicles: upcomingVehicles.rows,
        errors:           req.flash('error'),
        success:          req.flash('success')
      });

    } catch (err) {
      console.error('Dashboard error:', err);
      req.flash('error', 'Failed to load dashboard.');
      res.render('dashboard', {
        title: 'Dashboard', userName: req.session.userName,
        stats: {}, totalCustomers: 0, recentSms: [], upcomingVehicles: [],
        errors: req.flash('error'), success: []
      });
    }
  }
};

module.exports = DashboardController;
