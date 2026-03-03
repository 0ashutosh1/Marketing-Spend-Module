const authorize = require('../../src/shared/middleware/authorize');
const { ForbiddenError } = require('../../src/shared/utils/AppError');

describe('authorize middleware', () => {
  it('should call next() when user has required permission', () => {
    const middleware = authorize('order.create');
    const req = { user: { permissions: ['order.create', 'order.view'] } };
    const res = {};
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('should call next() for superadmin with wildcard permission', () => {
    const middleware = authorize('anything.here');
    const req = { user: { permissions: ['*'] } };
    const res = {};
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('should throw ForbiddenError for missing permission', () => {
    const middleware = authorize('order.delete');
    const req = { user: { permissions: ['order.view'] } };
    const res = {};
    const next = jest.fn();

    expect(() => middleware(req, res, next)).toThrow(ForbiddenError);
  });

  it('should throw ForbiddenError when no user on request', () => {
    const middleware = authorize('order.create');
    const req = {};
    const res = {};
    const next = jest.fn();

    expect(() => middleware(req, res, next)).toThrow(ForbiddenError);
  });
});
