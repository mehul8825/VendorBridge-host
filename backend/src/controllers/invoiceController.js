const { Invoice, PurchaseOrder, Quotation, Vendor, RFQ } = require('../models');

exports.getInvoices = async (req, res) => {
  try {
    const includeOpts = [
      { 
        model: PurchaseOrder, as: 'purchaseOrder',
        include: [{
          model: Quotation, as: 'quotation',
          include: [
            { model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] },
            { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }
          ]
        }]
      }
    ];

    let invoices;
    if (req.user.role === 'Vendor') {
      const vendor = await Vendor.findOne({ where: { userId: req.user.id } });
      if (!vendor) return res.json([]);
      invoices = await Invoice.findAll({ include: includeOpts, order: [['createdAt', 'DESC']] });
      invoices = invoices.filter(inv => inv.purchaseOrder?.quotation?.vendor?.id === vendor.id);
    } else {
      invoices = await Invoice.findAll({ include: includeOpts, order: [['createdAt', 'DESC']] });
    }
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.generateInvoice = async (req, res) => {
  try {
    const { poId, taxRate } = req.body;
    const po = await PurchaseOrder.findByPk(poId);
    if (!po) return res.status(404).json({ message: 'PO not found' });

    const existing = await Invoice.findOne({ where: { poId } });
    if (existing) return res.status(400).json({ message: 'Invoice already exists for this PO' });

    const rate = taxRate || 18;
    const baseAmount = po.totalAmount;
    const taxAmount = parseFloat((baseAmount * rate / 100).toFixed(2));
    const totalAmount = parseFloat((baseAmount + taxAmount).toFixed(2));
    const count = await Invoice.count();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    const invoice = await Invoice.create({ invoiceNumber, poId, baseAmount, taxAmount, totalAmount, dueDate, status: 'Pending' });

    const full = await Invoice.findByPk(invoice.id, {
      include: [{ model: PurchaseOrder, as: 'purchaseOrder', include: [{ model: Quotation, as: 'quotation', include: [{ model: Vendor, as: 'vendor', attributes: ['id', 'companyName'] }, { model: RFQ, as: 'rfq', attributes: ['id', 'title'] }] }] }]
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateInvoiceStatus = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    invoice.status = req.body.status;
    await invoice.save();
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
