const express = require('express');
const router = express.Router();
const transactionsController = require('../controllers/transactionsController');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, transactionsController.getAllTransactions);
router.post('/', verifyToken, transactionsController.createTransaction);

module.exports = router;
