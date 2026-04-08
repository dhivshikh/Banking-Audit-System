const express = require('express');
const router = express.Router();
const accountsController = require('../controllers/accountsController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.get('/', verifyToken, accountsController.getAllAccounts);
router.get('/:id/history', verifyToken, accountsController.getAccountHistory);
router.get('/:id/summary', verifyToken, accountsController.getAccountSummary);
router.put('/:id/block', verifyToken, authorizeRoles('admin'), accountsController.blockAccount);

module.exports = router;
