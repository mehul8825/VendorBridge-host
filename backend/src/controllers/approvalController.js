const { Approval, Quotation, Vendor, RFQ, User } = require('../models');

// Get all approvals (role-aware)
exports.getApprovals = async (req, res) => {
  try {
    const approvals = await Approval.findAll({
      include: [
        { 
          model: Quotation, 
          as: 'quotation',
          include: [
            { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] },
            { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }
          ]
        },
        { model: User, as: 'requestedBy', attributes: ['id', 'name'] },
        { model: User, as: 'approvedBy', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(approvals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create approval request (Procurement Officer sends selected quotation for manager approval)
exports.createApproval = async (req, res) => {
  try {
    const { quotationId, remarks } = req.body;

    const quotation = await Quotation.findByPk(quotationId);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });

    // Check if approval already exists
    const existing = await Approval.findOne({ where: { quotationId } });
    if (existing) return res.status(400).json({ message: 'Approval already requested for this quotation' });

    // Update quotation status
    quotation.status = 'Pending Approval';
    await quotation.save();

    const approval = await Approval.create({
      quotationId,
      requestedById: req.user.id,
      remarks: remarks || '',
      status: 'Pending'
    });

    const fullApproval = await Approval.findByPk(approval.id, {
      include: [
        { 
          model: Quotation, 
          as: 'quotation',
          include: [
            { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] },
            { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }
          ]
        },
        { model: User, as: 'requestedBy', attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json(fullApproval);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Approve or reject (Manager only)
exports.handleApproval = async (req, res) => {
  try {
    const { status, remarks } = req.body; // status: 'Approved' or 'Rejected'
    
    const approval = await Approval.findByPk(req.params.id, {
      include: [
        { 
          model: Quotation, 
          as: 'quotation',
          include: [{ model: RFQ, as: 'rfq' }]
        }
      ]
    });
    if (!approval) return res.status(404).json({ message: 'Approval not found' });

    approval.status = status;
    approval.approvedById = req.user.id;
    if (remarks) approval.remarks = remarks;
    await approval.save();

    // Update quotation status
    const quotation = approval.quotation;
    quotation.status = status === 'Approved' ? 'Approved' : 'Rejected';
    await quotation.save();

    // If approved, update RFQ status to Awarded
    if (status === 'Approved') {
      await RFQ.update({ status: 'Awarded' }, { where: { id: quotation.rfqId } });
    }

    // If rejected, reopen quotations for re-evaluation
    if (status === 'Rejected') {
      await RFQ.update({ status: 'Open' }, { where: { id: quotation.rfqId } });
      // Reset other quotations back to Submitted so procurement can re-evaluate
      await Quotation.update(
        { status: 'Submitted' },
        { where: { rfqId: quotation.rfqId } }
      );
    }

    res.json({ message: `Approval ${status.toLowerCase()}`, approval });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
