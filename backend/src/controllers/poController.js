const { PurchaseOrder, Quotation, Vendor, RFQ, Invoice } = require('../models');

// Get all purchase orders (role-aware)
exports.getPurchaseOrders = async (req, res) => {
  try {
    const userRole = req.user.role;
    let pos;

    const includeOpts = [
      { 
        model: Quotation, 
        as: 'quotation',
        include: [
          { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] },
          { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }
        ]
      },
      { model: Invoice, as: 'invoice' }
    ];

    if (userRole === 'Vendor') {
      // Vendor sees only their POs
      const vendor = await Vendor.findOne({ where: { userId: req.user.id } });
      if (!vendor) return res.json([]);

      pos = await PurchaseOrder.findAll({
        include: includeOpts,
        order: [['createdAt', 'DESC']]
      });
      // Filter POs belonging to this vendor
      pos = pos.filter(po => po.quotation?.vendor?.id === vendor.id);
    } else {
      pos = await PurchaseOrder.findAll({
        include: includeOpts,
        order: [['createdAt', 'DESC']]
      });
    }

    res.json(pos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Generate PO from approved quotation
exports.generatePO = async (req, res) => {
  try {
    const { quotationId } = req.body;

    const quotation = await Quotation.findByPk(quotationId, {
      include: [{ model: RFQ, as: 'rfq' }]
    });
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    if (quotation.status !== 'Approved') return res.status(400).json({ message: 'Quotation must be approved before generating PO' });

    // Check if PO already exists
    const existing = await PurchaseOrder.findOne({ where: { quotationId } });
    if (existing) return res.status(400).json({ message: 'PO already generated for this quotation' });

    // Generate PO number
    const count = await PurchaseOrder.count();
    const poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const po = await PurchaseOrder.create({
      poNumber,
      quotationId,
      totalAmount: quotation.totalPrice,
      status: 'Issued'
    });

    // Re-fetch with associations
    const fullPO = await PurchaseOrder.findByPk(po.id, {
      include: [
        { 
          model: Quotation, 
          as: 'quotation',
          include: [
            { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] },
            { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }
          ]
        }
      ]
    });

    res.status(201).json(fullPO);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update PO status
exports.updatePOStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const po = await PurchaseOrder.findByPk(req.params.id);
    if (!po) return res.status(404).json({ message: 'PO not found' });
    
    po.status = status;
    await po.save();
    res.json(po);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
