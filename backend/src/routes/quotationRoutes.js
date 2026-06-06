const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getQuotations, getQuotationsByRFQ, submitQuotation, updateQuotation, selectQuotation } = require('../controllers/quotationController');
const router = express.Router();

router.get('/', authMiddleware, getQuotations);
router.get('/rfq/:rfqId', authMiddleware, getQuotationsByRFQ);
router.post('/', authMiddleware, roleMiddleware(['Vendor']), submitQuotation);
router.put('/:id', authMiddleware, roleMiddleware(['Vendor']), updateQuotation);
router.patch('/:id/select', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), selectQuotation);

module.exports = router;
