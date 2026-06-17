'use strict';

const CustomerModel = require('../models/customerModel');
const VehicleModel  = require('../models/vehicleModel');

const CustomerController = {

  async index(req, res) {
    try {
      const { q } = req.query;
      const customers = q
        ? await CustomerModel.search(q)
        : await CustomerModel.getAll();

      res.render('customers/index', {
        title:     'Customers',
        customers,
        search:    q || '',
        userName:  req.session.userName,
        errors:    req.flash('error'),
        success:   req.flash('success')
      });
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to load customers.');
      res.redirect('/dashboard');
    }
  },

  showAdd(req, res) {
    res.render('customers/add', {
      title:   'Add Customer',
      userName: req.session.userName,
      errors:  req.flash('error'),
      success: req.flash('success')
    });
  },

  async add(req, res) {
    const { first_name, last_name, email, phone, address, notes } = req.body;

    if (!first_name || !last_name || !phone) {
      req.flash('error', 'First name, last name and phone are required.');
      return res.redirect('/customers/add');
    }

    try {
      await CustomerModel.create({ first_name, last_name, email, phone, address, notes });
      req.flash('success', `Customer ${first_name} ${last_name} added successfully.`);
      return res.redirect('/customers');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to add customer.');
      return res.redirect('/customers/add');
    }
  },

  async showEdit(req, res) {
    try {
      const customer = await CustomerModel.getById(req.params.id);
      if (!customer) {
        req.flash('error', 'Customer not found.');
        return res.redirect('/customers');
      }
      res.render('customers/edit', {
        title:    'Edit Customer',
        customer,
        userName: req.session.userName,
        errors:   req.flash('error'),
        success:  req.flash('success')
      });
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to load customer.');
      res.redirect('/customers');
    }
  },

  async edit(req, res) {
    const { first_name, last_name, email, phone, address, notes } = req.body;
    const { id } = req.params;

    if (!first_name || !last_name || !phone) {
      req.flash('error', 'First name, last name and phone are required.');
      return res.redirect(`/customers/${id}/edit`);
    }

    try {
      await CustomerModel.update(id, { first_name, last_name, email, phone, address, notes });
      req.flash('success', 'Customer updated successfully.');
      return res.redirect('/customers');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to update customer.');
      return res.redirect(`/customers/${id}/edit`);
    }
  },

  async delete(req, res) {
    try {
      await CustomerModel.delete(req.params.id);
      req.flash('success', 'Customer deleted successfully.');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to delete customer.');
    }
    res.redirect('/customers');
  },

  async view(req, res) {
    try {
      const customer = await CustomerModel.getById(req.params.id);
      if (!customer) {
        req.flash('error', 'Customer not found.');
        return res.redirect('/customers');
      }
      const vehicles = await VehicleModel.getByCustomerId(req.params.id);
      res.render('customers/view', {
        title:    `${customer.first_name} ${customer.last_name}`,
        customer,
        vehicles,
        userName: req.session.userName,
        errors:   req.flash('error'),
        success:  req.flash('success')
      });
    } catch (err) {
      console.error(err);
      req.flash('error', 'Failed to load customer details.');
      res.redirect('/customers');
    }
  }
};

module.exports = CustomerController;
