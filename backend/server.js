require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./src/models');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/vendors', require('./src/routes/vendorRoutes'));
app.use('/api/rfqs', require('./src/routes/rfqRoutes'));
app.use('/api/dashboard', require('./src/routes/dashboardRoutes'));
app.use('/api/quotations', require('./src/routes/quotationRoutes'));
app.use('/api/approvals', require('./src/routes/approvalRoutes'));
app.use('/api/pos', require('./src/routes/poRoutes'));
app.use('/api/invoices', require('./src/routes/invoiceRoutes'));

// Lazy database sync middleware for serverless environment
let isSynced = false;
app.use(async (req, res, next) => {
  if (!isSynced) {
    try {
      await sequelize.sync({ alter: true });
      isSynced = true;
    } catch (err) {
      console.error('Database sync failed during request:', err);
    }
  }
  next();
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  sequelize.sync({ alter: true }).then(() => {
    console.log('Database synced');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  }).catch(err => {
    console.error('Database sync failed:', err);
  });
}

module.exports = app;

