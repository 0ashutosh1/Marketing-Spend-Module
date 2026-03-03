const orderRepository = require('./order.repository');
const customerRepository = require('../customer/customer.repository');
const { NotFoundError, BadRequestError } = require('../../shared/utils/AppError');
const { buildPaginationOptions, buildDateRangeFilter } = require('../../shared/utils/queryHelpers');
const { getCache, setCache, deleteCachePattern } = require('../../shared/utils/cacheHelper');
const { CACHE_TTL } = require('../../shared/constants');
const logger = require('../../shared/utils/logger');

class OrderService {
  // ─── Orders ──────────────────────────────

  async createOrder(data) {
    // Verify customer exists
    const customer = await customerRepository.findById(data.customer);
    if (!customer) throw new BadRequestError('Customer not found');

    // Generate order number
    data.orderNumber = await orderRepository.getNextOrderNumber();

    const order = await orderRepository.create(data);

    // Create order items if provided
    if (data.items && data.items.length > 0) {
      const items = data.items.map((item) => ({
        ...item,
        order: order._id,
        totalPrice: item.unitPrice * item.quantity - (item.discount || 0),
      }));
      await orderRepository.createManyItems(items);
    }

    // Invalidate dashboard cache
    await deleteCachePattern('dashboard:*');

    return orderRepository.findById(order._id);
  }

  async getOrderById(id) {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError('Order not found');
    return order;
  }

  async getAllOrders(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.status) filter.status = query.status;
    if (query.paymentMode) filter.paymentMode = query.paymentMode;
    if (query.customer) filter.customer = query.customer;
    if (query.sourceType) filter.sourceType = query.sourceType;

    const dateFilter = buildDateRangeFilter('createdAt', query.startDate, query.endDate);
    Object.assign(filter, dateFilter);

    const [data, total] = await Promise.all([
      orderRepository.findAll(filter, { skip, limit, sort }),
      orderRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateOrder(id, data) {
    const order = await orderRepository.updateById(id, data);
    if (!order) throw new NotFoundError('Order not found');

    // Invalidate dashboard cache on financial changes
    await deleteCachePattern('dashboard:*');

    return order;
  }

  async deleteOrder(id) {
    const order = await orderRepository.softDelete(id);
    if (!order) throw new NotFoundError('Order not found');
    await orderRepository.deleteItemsByOrder(id);
    await deleteCachePattern('dashboard:*');
    return order;
  }

  // ─── Dashboard ───────────────────────────

  async getDashboard(startDate, endDate) {
    const cacheKey = `dashboard:${startDate || 'all'}:${endDate || 'all'}`;
    const cached = await getCache(cacheKey);
    if (cached) return cached;

    const dashboard = await orderRepository.dashboardAggregation(startDate, endDate);

    await setCache(cacheKey, dashboard, CACHE_TTL.DASHBOARD);
    return dashboard;
  }

  // ─── Shopify Sync (fulfilled only) ──────

  async syncFromShopify(shopifyOrder) {
    try {
      // Only sync fulfilled orders
      if (shopifyOrder.fulfillment_status !== 'fulfilled') {
        logger.info(`Skipping unfulfilled Shopify order: ${shopifyOrder.id}`);
        return null;
      }

      // Upsert customer
      const customerData = {
        name: `${shopifyOrder.customer?.first_name || ''} ${shopifyOrder.customer?.last_name || ''}`.trim() || 'Unknown',
        mobile: shopifyOrder.customer?.phone?.replace(/\D/g, '').slice(-10) || '0000000000',
        email: shopifyOrder.customer?.email,
        shopifyCustomerId: shopifyOrder.customer?.id ? String(shopifyOrder.customer.id) : undefined,
      };

      if (shopifyOrder.shipping_address) {
        customerData.address = {
          street: `${shopifyOrder.shipping_address.address1 || ''} ${shopifyOrder.shipping_address.address2 || ''}`.trim(),
          city: shopifyOrder.shipping_address.city,
          state: shopifyOrder.shipping_address.province,
          pincode: shopifyOrder.shipping_address.zip,
          country: shopifyOrder.shipping_address.country,
        };
      }

      let customer;
      if (customerData.shopifyCustomerId) {
        customer = await customerRepository.upsertByShopifyId(
          customerData.shopifyCustomerId,
          customerData
        );
      } else {
        customer = await customerRepository.create(customerData);
      }

      // Check if order already exists
      const existing = await orderRepository.findByShopifyId(String(shopifyOrder.id));

      const totalAmount = parseFloat(shopifyOrder.total_price) || 0;
      const shippingCost = shopifyOrder.shipping_lines?.reduce(
        (sum, line) => sum + (parseFloat(line.price) || 0),
        0
      ) || 0;
      const discount = parseFloat(shopifyOrder.total_discounts) || 0;

      const orderData = {
        shopifyOrderId: String(shopifyOrder.id),
        orderNumber: existing?.orderNumber || `SH-${shopifyOrder.order_number || shopifyOrder.id}`,
        sourceType: 'shopify',
        customer: customer._id,
        status: 'delivered',
        fulfillmentStatus: 'fulfilled',
        paymentMode: shopifyOrder.financial_status === 'paid' ? 'Prepaid' : 'COD',
        totalAmount,
        shippingCost,
        discount,
        actualCost: 0,
        marketingCost: 0,
        shopifyData: shopifyOrder,
        shippingAddress: customerData.address,
      };

      // Calculate EBITDA
      orderData.ebitda = totalAmount - shippingCost - discount;

      let order;
      if (existing) {
        order = await orderRepository.updateById(existing._id, orderData);
      } else {
        order = await orderRepository.create(orderData);
      }

      // Sync order items
      if (shopifyOrder.line_items && !existing) {
        const items = shopifyOrder.line_items.map((item) => ({
          order: order._id,
          shopifyLineItemId: String(item.id),
          title: item.title,
          sku: item.sku,
          quantity: item.quantity,
          unitPrice: parseFloat(item.price) || 0,
          totalPrice: (parseFloat(item.price) || 0) * item.quantity,
          discount: item.total_discount ? parseFloat(item.total_discount) : 0,
        }));
        await orderRepository.createManyItems(items);
      }

      await deleteCachePattern('dashboard:*');
      logger.info(`Shopify order synced: ${shopifyOrder.id}`);
      return order;
    } catch (error) {
      logger.error(`Shopify order sync failed for ${shopifyOrder.id}:`, error);
      throw error;
    }
  }

  // ─── Order Items ─────────────────────────

  async getOrderItems(orderId) {
    return orderRepository.findItemsByOrder(orderId);
  }

  async addOrderItem(orderId, itemData) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');

    itemData.order = orderId;
    itemData.totalPrice = itemData.unitPrice * itemData.quantity - (itemData.discount || 0);
    const item = await orderRepository.createItem(itemData);

    // Recalculate total & EBITDA
    await this._recalculateOrderTotal(orderId);

    return item;
  }

  async updateOrderItem(itemId, data) {
    if (data.unitPrice !== undefined || data.quantity !== undefined) {
      // Fetch current item to fill in missing fields for recalculation
      const OrderItem = require('./orderItem.model');
      const current = await OrderItem.findById(itemId).lean();
      if (current) {
        const qty = data.quantity !== undefined ? data.quantity : current.quantity;
        const price = data.unitPrice !== undefined ? data.unitPrice : current.unitPrice;
        const disc = data.discount !== undefined ? data.discount : (current.discount || 0);
        data.totalPrice = price * qty - disc;
      }
    }
    const item = await orderRepository.updateItemById(itemId, data);
    if (!item) throw new NotFoundError('Order item not found');

    // Recalculate parent order total & EBITDA
    await this._recalculateOrderTotal(item.order);
    await deleteCachePattern('dashboard:*');

    return item;
  }

  async deleteOrderItem(itemId) {
    const OrderItem = require('./orderItem.model');
    const item = await OrderItem.findById(itemId);
    if (!item) throw new NotFoundError('Order item not found');

    const orderId = item.order;
    await OrderItem.findByIdAndUpdate(itemId, { isDeleted: true });

    // Recalculate parent order total & EBITDA
    await this._recalculateOrderTotal(orderId);
    await deleteCachePattern('dashboard:*');
  }

  async _recalculateOrderTotal(orderId) {
    const items = await orderRepository.findItemsByOrder(orderId);
    const totalAmount = items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    await orderRepository.updateById(orderId, { totalAmount });
  }
}

module.exports = new OrderService();
