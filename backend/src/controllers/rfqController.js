const { RFQ, Vendor, RFQVendor, Quotation } = require('../models');

exports.getRFQs = async (req, res) => {
  try {
    const userRole = req.user.role;
    let rfqs;

    if (userRole === 'Vendor') {
      // Vendors only see RFQs assigned to them
      const vendor = await Vendor.findOne({ where: { userId: req.user.id } });
      if (!vendor) return res.json([]);
      
      rfqs = await RFQ.findAll({
        include: [
          { 
            model: Vendor, 
            as: 'assignedVendors',
            through: { attributes: ['status'] },
            attributes: ['id', 'companyName']
          },
          {
            model: Quotation,
            as: 'quotations',
            attributes: ['id', 'vendorId', 'totalPrice', 'status']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
      // Filter to only RFQs that include this vendor
      rfqs = rfqs.filter(rfq => 
        rfq.assignedVendors.some(v => v.id === vendor.id)
      );
    } else {
      // Admin and Procurement Officer see all RFQs
      rfqs = await RFQ.findAll({
        include: [
          { 
            model: Vendor, 
            as: 'assignedVendors',
            through: { attributes: ['status'] },
            attributes: ['id', 'companyName']
          },
          {
            model: Quotation,
            as: 'quotations',
            attributes: ['id', 'vendorId', 'totalPrice', 'status']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    }

    res.json(rfqs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createRFQ = async (req, res) => {
  try {
    const { title, description, deadline, quantity, category, vendorIds } = req.body;
    const rfq = await RFQ.create({ 
      title, 
      description, 
      deadline,
      quantity: quantity || 1,
      category: category || '',
      createdBy: req.user.id
    });

    // Assign vendors to this RFQ
    if (vendorIds && vendorIds.length > 0) {
      const assignments = vendorIds.map(vendorId => ({
        rfqId: rfq.id,
        vendorId,
        status: 'Invited'
      }));
      await RFQVendor.bulkCreate(assignments);
    }

    // Re-fetch with associations
    const fullRFQ = await RFQ.findByPk(rfq.id, {
      include: [
        { model: Vendor, as: 'assignedVendors', through: { attributes: ['status'] } }
      ]
    });

    res.status(201).json(fullRFQ);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRFQById = async (req, res) => {
  try {
    const rfq = await RFQ.findByPk(req.params.id, {
      include: [
        { 
          model: Vendor, 
          as: 'assignedVendors',
          through: { attributes: ['status'] },
          attributes: ['id', 'companyName', 'category', 'rating']
        },
        {
          model: Quotation,
          as: 'quotations',
          include: [
            { model: Vendor, as: 'vendor', attributes: ['id', 'companyName', 'rating'] }
          ]
        }
      ]
    });
    if (!rfq) return res.status(404).json({ message: 'RFQ not found' });
    res.json(rfq);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateRFQStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const rfq = await RFQ.findByPk(req.params.id);
    if (!rfq) return res.status(404).json({ message: 'RFQ not found' });
    
    rfq.status = status;
    await rfq.save();
    res.json(rfq);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
