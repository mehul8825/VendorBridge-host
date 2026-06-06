const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { getApprovals, createApproval, handleApproval } = require('../controllers/approvalController');
const router = express.Router();

router.get('/', authMiddleware, getApprovals);
router.post('/', authMiddleware, roleMiddleware(['Admin', 'Procurement Officer']), createApproval);
router.patch('/:id', authMiddleware, roleMiddleware(['Admin', 'Manager']), handleApproval);

module.exports = router;
