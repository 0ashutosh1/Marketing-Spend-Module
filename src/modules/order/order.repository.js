const Order = require('./order.model');
const OrderItem = require('./orderItem.model');

class OrderRepository {
  // ─── Orders ──────────────────────────────

  async create(data) {
    const order = new Order(data);
    return order.save(); // Triggers pre-save EBITDA calc
  }

  async findById(id) {
    return Order.findById(id)
      .populate('customer', 'name mobile email')
      .populate('items')
      .populate('createdBy', 'name email')
      .lean();
  }

  async findByShopifyId(shopifyOrderId) {
    return Order.findOne({ shopifyOrderId }).lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}) {
    return Order.find(filter)
      .populate('customer', 'name mobile email')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return Order.countDocuments(filter);
  }

  async updateById(id, data) {
    // Use save() to trigger EBITDA recalculation
    const order = await Order.findById(id);
    if (!order) return null;

    Object.assign(order, data);
    await order.save();

    return Order.findById(id)
      .populate('customer', 'name mobile email')
      .populate('items')
      .populate('createdBy', 'name email')
      .lean();
  }

  async softDelete(id) {
    return Order.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async getNextOrderNumber() {
    const lastOrder = await Order.findOne(
      { orderNumber: /^ORD-/ },
      { orderNumber: 1 }
    )
      .sort({ orderNumber: -1 })
      .lean();

    if (!lastOrder || !lastOrder.orderNumber) {
      return 'ORD-000001';
    }

    const lastNum = parseInt(lastOrder.orderNumber.replace('ORD-', ''), 10) || 0;
    return `ORD-${String(lastNum + 1).padStart(6, '0')}`;
  }

  /**
   * Dashboard aggregation: revenue, EBITDA, count, payment breakdown.
   */
  async dashboardAggregation(startDate, endDate) {
    const match = { isDeleted: false };
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }

    const [summary, paymentBreakdown] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            totalEbitda: { $sum: '$ebitda' },
            totalOrders: { $sum: 1 },
            avgOrderValue: { $avg: '$totalAmount' },
            totalShippingCost: { $sum: '$shippingCost' },
            totalDiscount: { $sum: '$discount' },
            totalMarketingCost: { $sum: '$marketingCost' },
            totalActualCost: { $sum: '$actualCost' },
          },
        },
        {
          $project: {
            _id: 0,
            totalRevenue: { $round: ['$totalRevenue', 2] },
            totalEbitda: { $round: ['$totalEbitda', 2] },
            totalOrders: 1,
            avgOrderValue: { $round: ['$avgOrderValue', 2] },
            totalShippingCost: { $round: ['$totalShippingCost', 2] },
            totalDiscount: { $round: ['$totalDiscount', 2] },
            totalMarketingCost: { $round: ['$totalMarketingCost', 2] },
            totalActualCost: { $round: ['$totalActualCost', 2] },
          },
        },
      ]),
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$paymentMode',
            count: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
          },
        },
        {
          $project: {
            paymentMode: '$_id',
            count: 1,
            totalAmount: { $round: ['$totalAmount', 2] },
            _id: 0,
          },
        },
      ]),
    ]);

    return {
      ...(summary[0] || {
        totalRevenue: 0,
        totalEbitda: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        totalShippingCost: 0,
        totalDiscount: 0,
        totalMarketingCost: 0,
        totalActualCost: 0,
      }),
      paymentBreakdown,
    };
  }

  // ─── Order Items ─────────────────────────

  async createItem(data) {
    const item = new OrderItem(data);
    return item.save();
  }

  async createManyItems(items) {
    return OrderItem.insertMany(items);
  }

  async findItemsByOrder(orderId) {
    return OrderItem.find({ order: orderId, isDeleted: false })
      .populate('product', 'title')
      .populate('variant', 'title sku')
      .lean();
  }

  async updateItemById(id, data) {
    return OrderItem.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async deleteItemsByOrder(orderId) {
    return OrderItem.updateMany({ order: orderId }, { isDeleted: true });
  }
}

module.exports = new OrderRepository();
