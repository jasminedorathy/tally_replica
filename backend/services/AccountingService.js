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
    
    // Create the Voucher (Header)
    const voucher = await Voucher.create({
      CompanyId: companyId,
      voucherType,
      date: date || new Date(),
      narration: narration || `Auto-generated ${voucherType} entry for ${reference || 'System Action'}`,
    }, options);

    // 3. Create the Transaction Lines
    const transactionLines = entries.map(entry => {
      if (!entry.ledgerId) throw new Error('INTEGRITY ERROR: Missing Ledger ID in transaction line.');
      return {
        VoucherId: voucher.id,
        LedgerId: entry.ledgerId,
        debit: parseFloat(entry.debit || 0),
        credit: parseFloat(entry.credit || 0)
      };
    });

    await Transaction.bulkCreate(transactionLines, options);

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
