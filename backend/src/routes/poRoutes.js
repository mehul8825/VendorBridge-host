const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getPurchaseOrders, generatePO, updatePOStatus } = require('../controllers/poController');
const router = express.Router();

router.get('/', authMiddleware, getPurchaseOrders);
router.post('/', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), generatePO);
router.patch('/:id/status', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), updatePOStatus);

module.exports = router;
