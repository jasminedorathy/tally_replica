const { Voucher, Transaction, Ledger, sequelize } = require('../models');

class AccountingService {
  /**
   * Universal Journal Engine: The absolute core of the accounting system.
   * Every financial action (Sales, Purchases, Payments) MUST route through this engine.
   * Ensures strict Double-Entry Accounting rules (Debits = Credits).
   */
  static async recordJournalEntry({ companyId, date, narration, reference, voucherType = 'Journal', entries }, dbTransaction = null) {
    // 1. Validate Double Entry Rule
    const totalDebit = entries.reduce((sum, e) => sum + parseFloat(e.debit || 0), 0);
    const totalCredit = entries.reduce((sum, e) => sum + parseFloat(e.credit || 0), 0);

    // Using a tolerance for floating point comparisons
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error(`INTEGRITY ERROR: Unbalanced journal entry. Debits (₹${totalDebit}) != Credits (₹${totalCredit})`);
    }

    if (totalDebit <= 0) {
      throw new Error('INTEGRITY ERROR: Journal entry must have a non-zero positive value.');
    }

    // 2. Execute within transaction lock
    const options = dbTransaction ? { transaction: dbTransaction } : {};
    
    // Create the Voucher (Header) with auto-numbering
    const prefix = voucherType.substring(0, 3).toUpperCase();
    const count = await Voucher.count({ where: { CompanyId: companyId, voucherType }, ...options });
    const voucherNumber = `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const voucher = await Voucher.create({
      CompanyId: companyId,
      voucherType,
      voucherNumber,
      date: date || new Date(),
      narration: narration || `Auto-generated ${voucherType} entry`,
    }, options);

    // 3. Create the Transaction Lines
    for (const entry of entries) {
      if (!entry.ledgerId) throw new Error('INTEGRITY ERROR: Missing Ledger ID in transaction line.');
      
      await Transaction.create({
        VoucherId: voucher.id,
        LedgerId: entry.ledgerId,
        debit: parseFloat(entry.debit || 0),
        credit: parseFloat(entry.credit || 0)
      }, options);

      // 4. Update Ledger Real-time Balance (Tally Standard)
      const ledger = await Ledger.findByPk(entry.ledgerId, options);
      if (ledger) {
        const delta = parseFloat(entry.debit || 0) - parseFloat(entry.credit || 0);
        ledger.currentBalance = parseFloat(ledger.currentBalance) + delta;
        await ledger.save(options);
      }
    }

    // 5. AUDIT TRAIL LOGGING (Module 5: Security & Audit)
    const { AuditLog } = require('../models');
    await AuditLog.create({
      CompanyId: companyId,
      action: 'CREATE_VOUCHER',
      tableName: 'Vouchers',
      recordId: voucher.id,
      newData: {
        voucherNumber,
        voucherType,
        date,
        narration,
        entries
      }
    }, options);

    return voucher;
  }

  /**
   * Specialized Wrapper for Invoices hitting Accounts Receivable & Sales
   */
  static async recordSalesInvoice({ companyId, customerLedgerId, salesLedgerId, amount, invoiceNumber, date }, dbTransaction = null) {
    return this.recordJournalEntry({
      companyId,
      date,
      voucherType: 'Sales',
      reference: `INV-${invoiceNumber}`,
      narration: `Automated entry for Sales Invoice #${invoiceNumber}`,
      entries: [
        { ledgerId: customerLedgerId, debit: amount, credit: 0 }, // Dr: Accounts Receivable
        { ledgerId: salesLedgerId, debit: 0, credit: amount }     // Cr: Sales Account
      ]
    }, dbTransaction);
  }

  /**
   * Specialized Wrapper for Purachases hitting Accounts Payable & Inventory/Purchases
   */
  static async recordPurchaseBill({ companyId, vendorLedgerId, purchaseLedgerId, amount, billNumber, date }, dbTransaction = null) {
    return this.recordJournalEntry({
      companyId,
      date,
      voucherType: 'Purchase',
      reference: `BILL-${billNumber}`,
      narration: `Automated entry for Purchase Bill #${billNumber}`,
      entries: [
        { ledgerId: purchaseLedgerId, debit: amount, credit: 0 }, // Dr: Purchases
        { ledgerId: vendorLedgerId, debit: 0, credit: amount }    // Cr: Accounts Payable
      ]
    }, dbTransaction);
  }
}

module.exports = AccountingService;
