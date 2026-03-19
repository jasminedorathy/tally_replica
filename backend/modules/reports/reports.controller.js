const { Ledger, Group, Transaction, Voucher, sequelize } = require('../../models');
const { Op } = require('sequelize');

/**
 * TRIAL BALANCE
 * Lists every ledger with its total debit, total credit, and closing balance.
 * Tally formula: Closing = Opening + TotalDebit - TotalCredit
 */
exports.getTrialBalance = async (req, res) => {
  try {
    const { companyId } = req.params;

    const ledgers = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [
        { model: Group, attributes: ['name', 'nature'] },
        {
          model: Transaction,
          attributes: []
        }
      ],
      attributes: {
        include: [
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.debit')), 0), 'totalDebit'],
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.credit')), 0), 'totalCredit']
        ]
      },
      group: ['Ledger.id', 'Group.id'],
      raw: true,
      nest: true
    });

    const trialBalance = ledgers.map(l => {
      const opening = parseFloat(l.openingBalance || 0);
      const debit = parseFloat(l.totalDebit || 0);
      const credit = parseFloat(l.totalCredit || 0);
      const closing = opening + debit - credit;

      return {
        ledgerId: l.id,
        ledgerName: l.name,
        group: l.Group?.name || 'Ungrouped',
        nature: l.Group?.nature || 'Unknown',
        openingBalance: opening,
        totalDebit: debit,
        totalCredit: credit,
        closingBalance: closing
      };
    });

    // Summary
    const totalDebitSum = trialBalance.reduce((s, r) => s + r.totalDebit, 0);
    const totalCreditSum = trialBalance.reduce((s, r) => s + r.totalCredit, 0);

    res.json({
      trialBalance,
      summary: {
        totalDebit: totalDebitSum,
        totalCredit: totalCreditSum,
        isBalanced: Math.abs(totalDebitSum - totalCreditSum) < 0.01
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * PROFIT & LOSS STATEMENT
 * Income - Expenses = Net Profit/Loss
 */
exports.getProfitAndLoss = async (req, res) => {
  try {
    const { companyId } = req.params;

    const ledgers = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [
        { model: Group, attributes: ['name', 'nature'], where: { nature: { [Op.in]: ['Income', 'Expenses'] } } },
        { model: Transaction, attributes: [] }
      ],
      attributes: {
        include: [
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.debit')), 0), 'totalDebit'],
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.credit')), 0), 'totalCredit']
        ]
      },
      group: ['Ledger.id', 'Group.id'],
      raw: true,
      nest: true
    });

    const income = [];
    const expenses = [];
    let totalIncome = 0;
    let totalExpenses = 0;

    ledgers.forEach(l => {
      const amount = parseFloat(l.totalCredit || 0) - parseFloat(l.totalDebit || 0);
      const entry = { name: l.name, group: l.Group?.name, amount: Math.abs(amount) };

      if (l.Group?.nature === 'Income') {
        income.push(entry);
        totalIncome += entry.amount;
      } else {
        expenses.push(entry);
        totalExpenses += entry.amount;
      }
    });

    res.json({
      income,
      expenses,
      totalIncome,
      totalExpenses,
      netProfit: totalIncome - totalExpenses
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * BALANCE SHEET
 * Assets = Liabilities + Equity (Capital)
 */
exports.getBalanceSheet = async (req, res) => {
  try {
    const { companyId } = req.params;

    const ledgers = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [
        { model: Group, attributes: ['name', 'nature'], where: { nature: { [Op.in]: ['Assets', 'Liabilities'] } } },
        { model: Transaction, attributes: [] }
      ],
      attributes: {
        include: [
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.debit')), 0), 'totalDebit'],
          [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transactions.credit')), 0), 'totalCredit']
        ]
      },
      group: ['Ledger.id', 'Group.id'],
      raw: true,
      nest: true
    });

    const assets = [];
    const liabilities = [];
    let totalAssets = 0;
    let totalLiabilities = 0;

    ledgers.forEach(l => {
      const opening = parseFloat(l.openingBalance || 0);
      const closing = opening + parseFloat(l.totalDebit || 0) - parseFloat(l.totalCredit || 0);
      const entry = { name: l.name, group: l.Group?.name, balance: Math.abs(closing) };

      if (l.Group?.nature === 'Assets') {
        assets.push(entry);
        totalAssets += entry.balance;
      } else {
        liabilities.push(entry);
        totalLiabilities += entry.balance;
      }
    });

    res.json({
      assets,
      liabilities,
      totalAssets,
      totalLiabilities,
      difference: totalAssets - totalLiabilities
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DAYBOOK — All vouchers for a date range
 */
exports.getDaybook = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { from, to } = req.query;

    const where = { CompanyId: companyId };
    if (from && to) {
      where.date = { [Op.between]: [new Date(from), new Date(to)] };
    }

    const vouchers = await Voucher.findAll({
      where,
      include: [{
        model: Transaction,
        include: [{ model: Ledger, attributes: ['name'] }]
      }],
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json(vouchers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DASHBOARD STATS — Quick financial overview
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const { companyId } = req.params;

    const voucherCount = await Voucher.count({ where: { CompanyId: companyId } });
    const ledgerCount = await Ledger.count({ where: { CompanyId: companyId } });

    // 1. Profit & Loss Metrics
    const incomeResult = await Transaction.findAll({
      include: [{ model: Ledger, where: { CompanyId: companyId }, include: [{ model: Group, where: { nature: 'Income' } }] }],
      attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transaction.credit')), 0), 'totalIncome']],
      raw: true
    });

    const expenseResult = await Transaction.findAll({
      include: [{ model: Ledger, where: { CompanyId: companyId }, include: [{ model: Group, where: { nature: 'Expenses' } }] }],
      attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('Transaction.debit')), 0), 'totalExpenses']],
      raw: true
    });

    // 2. Liquidity (Cash & Bank)
    const cashResult = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [{ model: Group, where: { nature: 'Assets', name: { [Op.like]: '%Bank%' } } }],
      attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('currentBalance')), 0), 'totalCash']],
      raw: true
    });

    // 3. Receivables & Payables (Zoho-style)
    const receivableResult = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [{ model: Group, where: { name: { [Op.like]: '%Debtors%' } } }],
      attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('currentBalance')), 0), 'total']],
      raw: true
    });

    const payableResult = await Ledger.findAll({
      where: { CompanyId: companyId },
      include: [{ model: Group, where: { name: { [Op.like]: '%Creditors%' } } }],
      attributes: [[sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('currentBalance')), 0), 'total']],
      raw: true
    });

    res.json({
      voucherCount,
      ledgerCount,
      totalIncome: parseFloat(incomeResult[0]?.totalIncome || 0),
      totalExpenses: parseFloat(expenseResult[0]?.totalExpenses || 0),
      cashBalance: parseFloat(cashResult[0]?.totalCash || 0),
      receivables: Math.abs(parseFloat(receivableResult[0]?.total || 0)),
      payables: Math.abs(parseFloat(payableResult[0]?.total || 0)),
      netProfit: parseFloat(incomeResult[0]?.totalIncome || 0) - parseFloat(expenseResult[0]?.totalExpenses || 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
