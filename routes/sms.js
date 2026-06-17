'use strict';
const express = require('express');
const router  = express.Router();
const S = require('../controllers/smsController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get( '/promotions',      S.showPromo);
router.post('/promotions/send', S.sendPromo);
router.post('/reminder',        S.sendManualReminder);

module.exports = router;
