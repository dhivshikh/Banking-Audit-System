const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, auditController.getAuditLogs);

module.exports = router;
