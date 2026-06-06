const { Quotation, Vendor, RFQ, RFQVendor } = require('../models');

// Get quotations — role-aware
exports.getQuotations = async (req, res) => {
  try {
    const userRole = req.user.role;
    let quotations;

    if (userRole === 'Vendor') {
      // Vendor sees only their own quotations
      const vendor = await Vendor.findOne({ where: { userId: req.user.id } });
      if (!vendor) return res.json([]);
      
      quotations = await Quotation.findAll({
        where: { vendorId: vendor.id },
        include: [
          { model: RFQ, as: 'rfq', attributes: ['id', 'title', 'deadline', 'quantity', 'status'] },
          { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      // Admin, Procurement Officer, Manager see all
      quotations = await Quotation.findAll({
        include: [
          { model: RFQ, as: 'rfq', attributes: ['id', 'title', 'deadline', 'quantity', 'status'] },
          { model: Vendor, as: 'vendor', attributes: ['id', 'companyName', 'rating'] }
        ],
        order: [['createdAt', 'DESC']]
      });
    }

    res.json(quotations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get quotations for a specific RFQ (for comparison view)
exports.getQuotationsByRFQ = async (req, res) => {
  try {
    const quotations = await Quotation.findAll({
      where: { rfqId: req.params.rfqId },
      include: [
        { model: Vendor, as: 'vendor', attributes: ['id', 'companyName', 'rating', 'category'] }
      ],
      order: [['totalPrice', 'ASC']]
    });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Submit a quotation (Vendor only)
exports.submitQuotation = async (req, res) => {
  try {
    const { rfqId, unitPrice, totalPrice, deliveryTimeline, notes } = req.body;

    // Verify vendor exists for this user
    const vendor = await Vendor.findOne({ where: { userId: req.user.id } });
    if (!vendor) return res.status(403).json({ message: 'No vendor profile found for this user' });

    // Verify vendor is assigned to this RFQ
    const assignment = await RFQVendor.findOne({ where: { rfqId, vendorId: vendor.id } });
    if (!assignment) return res.status(403).json({ message: 'You are not invited to this RFQ' });

    // Check if vendor already submitted
    const existing = await Quotation.findOne({ where: { rfqId, vendorId: vendor.id } });
    if (existing) return res.status(400).json({ message: 'You already submitted a quotation for this RFQ. Use the edit endpoint.' });

    const quotation = await Quotation.create({
      rfqId,
      vendorId: vendor.id,
      unitPrice,
      totalPrice,
      deliveryTimeline,
      notes,
      status: 'Submitted'
    });

    // Update junction table status
    assignment.status = 'Quoted';
    await assignment.save();

    res.status(201).json(quotation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Edit a quotation (Vendor only, before deadline)
exports.updateQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findByPk(req.params.id, {
      include: [{ model: RFQ, as: 'rfq' }]
    });
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });

    // Check if deadline passed
    if (new Date(quotation.rfq.deadline) < new Date()) {
      return res.status(400).json({ message: 'RFQ deadline has passed. Cannot edit quotation.' });
    }

    const { unitPrice, totalPrice, deliveryTimeline, notes } = req.body;
    if (unitPrice !== undefined) quotation.unitPrice = unitPrice;
    if (totalPrice !== undefined) quotation.totalPrice = totalPrice;
    if (deliveryTimeline !== undefined) quotation.deliveryTimeline = deliveryTimeline;
    if (notes !== undefined) quotation.notes = notes;

    await quotation.save();
    res.json(quotation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Select a quotation (Procurement Officer selects a vendor)
exports.selectQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findByPk(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });

    // Mark this one as selected
    quotation.status = 'Selected';
    await quotation.save();

    // Mark others for same RFQ as rejected
    await Quotation.update(
      { status: 'Rejected' },
      { where: { rfqId: quotation.rfqId, id: { [require('sequelize').Op.ne]: quotation.id }, status: 'Submitted' } }
    );

    // Update RFQ status
    await RFQ.update({ status: 'Reviewing' }, { where: { id: quotation.rfqId } });

    res.json({ message: 'Quotation selected', quotation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
