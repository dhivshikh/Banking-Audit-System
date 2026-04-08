const express = require('express');
const router = express.Router();
const fraudController = require('../controllers/fraudController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.get('/', verifyToken, fraudController.getFraudAlerts);
router.put('/:id', verifyToken, authorizeRoles('admin', 'analyst'), fraudController.updateAlertStatus);

module.exports = router;
