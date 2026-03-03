const customerRepository = require('./customer.repository');
const { NotFoundError, ConflictError } = require('../../shared/utils/AppError');
const { buildPaginationOptions } = require('../../shared/utils/queryHelpers');

class CustomerService {
  async createCustomer(data) {
    const existing = await customerRepository.findByMobile(data.mobile);
    if (existing) throw new ConflictError('Customer with this mobile already exists');
    return customerRepository.create(data);
  }

  async getCustomerById(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  }

  async getAllCustomers(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.search) {
      const regex = new RegExp(query.search, 'i');
      filter.$or = [{ name: regex }, { mobile: regex }, { email: regex }];
    }

    const [data, total] = await Promise.all([
      customerRepository.findAll(filter, { skip, limit, sort }),
      customerRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateCustomer(id, data) {
    const customer = await customerRepository.updateById(id, data);
    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  }

  async deleteCustomer(id) {
    const customer = await customerRepository.softDelete(id);
    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  }

  async searchCustomers(searchTerm, query) {
    const { skip, limit, page } = buildPaginationOptions(query);
    const { data, total } = await customerRepository.search(searchTerm, { skip, limit });
    return { data, total, page, limit };
  }
}

module.exports = new CustomerService();
