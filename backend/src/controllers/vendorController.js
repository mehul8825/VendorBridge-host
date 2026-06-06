const { Vendor, User } = require('../models');

exports.getVendors = async (req, res) => {
  try {
    const vendors = await Vendor.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createVendor = async (req, res) => {
  try {
    const { companyName, category, contactPerson, contactEmail, contactPhone, gstNumber, userId } = req.body;
    const vendor = await Vendor.create({ 
      companyName, 
      category, 
      contactPerson,
      contactEmail,
      contactPhone,
      gstNumber,
      userId: userId || null, // Optional link to a user account
      status: 'Approved'
    });
    res.status(201).json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateVendorStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    vendor.status = status;
    await vendor.save();
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
