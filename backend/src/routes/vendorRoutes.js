const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getVendors, createVendor, updateVendorStatus } = require('../controllers/vendorController');
const router = express.Router();

router.get('/', authMiddleware, getVendors);
router.post('/', authMiddleware, roleMiddleware(['Admin']), createVendor);
router.patch('/:id/status', authMiddleware, roleMiddleware(['Admin']), updateVendorStatus);

module.exports = router;
