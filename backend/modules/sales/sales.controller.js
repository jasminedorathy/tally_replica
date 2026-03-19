const { SalesOrder, Ledger, Group } = require('../../models');
const AccountingService = require('../../services/AccountingService');

exports.createOrder = async (req, res) => {
  try {
    const { orderNumber, date, status, totalAmount, notes, customerId, companyId } = req.body;
    const order = await SalesOrder.create({
      orderNumber,
      date: date || undefined,
      status,
      totalAmount,
      notes,
      LedgerId: customerId || null,
      CompanyId: companyId
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { companyId } = req.params;
    const orders = await SalesOrder.findAll({
      where: { CompanyId: companyId },
      include: [{ model: Ledger, attributes: ['name'] }],
      order: [['date', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, totalAmount, notes } = req.body;
    
    const order = await SalesOrder.findByPk(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const previousStatus = order.status;
    await order.update({ status, totalAmount, notes });

    // AI Core: Auto-Ledger Generation via Universal Journal Engine
    if (status === 'Accepted' && previousStatus !== 'Accepted' && order.LedgerId && parseFloat(totalAmount) > 0) {
      // Step 1: Locate the primary Sales Ledger for Credit action
      const salesGroup = await Group.findOne({ where: { CompanyId: order.CompanyId, name: 'Sales Accounts' } });
      if (salesGroup) {
        let salesLedger = await Ledger.findOne({ where: { groupId: salesGroup.id, CompanyId: order.CompanyId } });
        
        // Step 2: Push transaction to the Double-Entry Brain
        if (salesLedger) {
           await AccountingService.recordSalesInvoice({
              companyId: order.CompanyId,
              customerLedgerId: order.LedgerId,
              salesLedgerId: salesLedger.id,
              amount: parseFloat(totalAmount),
              invoiceNumber: order.orderNumber,
              date: new Date()
           });
        }
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
