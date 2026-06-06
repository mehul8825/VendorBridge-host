const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getRFQs, createRFQ, getRFQById, updateRFQStatus } = require('../controllers/rfqController');
const router = express.Router();

router.get('/', authMiddleware, getRFQs);
router.post('/', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), createRFQ);
router.get('/:id', authMiddleware, getRFQById);
router.patch('/:id/status', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), updateRFQStatus);

module.exports = router;
