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

    // Safe count helpers — return 0 on any error
    const safeCount = async (model, where) => {
      try { return await model.count({ where }); } catch { return 0; }
    };
    const safeSum = async (model, field, where) => {
      try { return parseFloat(await model.sum(field, { where }) || 0); } catch { return 0; }
    };

    const [voucherCount, ledgerCount] = await Promise.all([
      safeCount(Voucher, { CompanyId: companyId }),
      safeCount(Ledger, { CompanyId: companyId }),
    ]);

    res.json({
      voucherCount,
      ledgerCount,
      totalIncome: 0,
      totalExpenses: 0,
      cashBalance: 0,
      receivables: 0,
      payables: 0,
      netProfit: 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
