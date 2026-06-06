const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getInvoices, generateInvoice, updateInvoiceStatus } = require('../controllers/invoiceController');
const router = express.Router();

router.get('/', authMiddleware, getInvoices);
router.post('/', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), generateInvoice);
router.patch('/:id/status', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), updateInvoiceStatus);

module.exports = router;
