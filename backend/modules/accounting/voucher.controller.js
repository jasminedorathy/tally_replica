const { Voucher, Transaction, Ledger, sequelize } = require('../../models');

exports.createVoucher = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { companyId, voucherType, date, narration, entries } = req.body;

    // 1. Validate entries exist
    if (!entries || entries.length < 2) {
      return res.status(400).json({ error: 'Minimum 2 entries required for double-entry.' });
    }

    // 2. Double-Entry Validation
    let totalDebit = 0;
    let totalCredit = 0;
    for (const entry of entries) {
      totalDebit += parseFloat(entry.debit || 0);
      totalCredit += parseFloat(entry.credit || 0);
    }

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({
        error: `Double Entry Mismatch: Debit(₹${totalDebit}) ≠ Credit(₹${totalCredit})`
      });
    }

    // 3. Generate Voucher Number
    const prefix = voucherType.substring(0, 3).toUpperCase();
    const count = await Voucher.count({ where: { CompanyId: companyId, voucherType } });
    const voucherNumber = `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    // 4. Create Voucher
    const voucher = await Voucher.create({
      CompanyId: companyId,
      voucherType,
      date,
      narration,
      voucherNumber
    }, { transaction: t });

    // 5. Create Transaction entries & update ledger balances
    for (const entry of entries) {
      const { ledgerId, debit, credit, gstRate, gstAmount, hsnCode } = entry;
      
      await Transaction.create({
        VoucherId: voucher.id,
        LedgerId: ledgerId,
        debit: parseFloat(debit || 0),
        credit: parseFloat(credit || 0),
        gstRate: gstRate || 0,
        gstAmount: gstAmount || 0,
        hsnCode: hsnCode || null
      }, { transaction: t });

      // Update ledger balance
      const ledger = await Ledger.findByPk(ledgerId, { transaction: t });
      if (ledger) {
        const change = parseFloat(debit || 0) - parseFloat(credit || 0);
        ledger.currentBalance = parseFloat(ledger.currentBalance) + change;
        await ledger.save({ transaction: t });
      }
    }

    await t.commit();
    res.status(201).json({
      message: 'Voucher created successfully.',
      voucher: {
        id: voucher.id,
        voucherNumber: voucher.voucherNumber,
        type: voucher.voucherType,
        date: voucher.date,
        totalDebit,
        totalCredit
      }
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
};

exports.getVouchers = async (req, res) => {
  try {
    const vouchers = await Voucher.findAll({
      where: { CompanyId: req.params.companyId },
      include: [{
        model: Transaction,
        include: [{ model: Ledger, attributes: ['id', 'name'] }]
      }],
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });
    res.json(vouchers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getVoucherById = async (req, res) => {
  try {
    const voucher = await Voucher.findByPk(req.params.id, {
      include: [{
        model: Transaction,
        include: [{ model: Ledger, attributes: ['id', 'name'] }]
      }]
    });
    if (!voucher) return res.status(404).json({ error: 'Voucher not found' });
    res.json(voucher);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
