const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ─── Modular Routes ────────────────────────────────────────
// 1. Authentication
app.use('/api/auth', require('./modules/auth/auth.routes'));

// 2. Company Management
app.use('/api/companies', require('./modules/company/company.routes'));

// 3. Accounting Core
app.use('/api/groups', require('./modules/accounting/group.routes'));
app.use('/api/ledgers', require('./modules/accounting/ledger.routes'));
app.use('/api/vouchers', require('./modules/accounting/voucher.routes'));
app.use('/api/accounting', require('./modules/accounting/accounting.routes'));

// 4. Reports & Analytics
app.use('/api/reports', require('./modules/reports/reports.routes'));

// 5. Sales & Orders
app.use('/api/sales', require('./modules/sales/sales.routes'));

// 6. Inventory Management
app.use('/api/inventory', require('./modules/inventory/inventory.routes'));

// 7. Bank Reconciliation
app.use('/api/reconciliation', require('./modules/reconciliation/reconciliation.routes'));

// ─── Health check ───
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', modules: ['auth', 'company', 'accounting', 'reports', 'inventory', 'reconciliation', 'sales'] });
});

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true }).then(() => {
  console.log('✅ Database synced');
  app.listen(PORT, () => {
    console.log(`🚀 Tally modular backend running on port ${PORT}`);
  });
}).catch(err => {
  console.error('❌ Error syncing database:', err);
});
