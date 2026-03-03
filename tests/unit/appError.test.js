const {
  AppError,
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
} = require('../../src/shared/utils/AppError');

describe('AppError', () => {
  it('should create an operational error with correct status code', () => {
    const error = new AppError('Something went wrong', 500);
    expect(error.message).toBe('Something went wrong');
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(true);
    expect(error.status).toBe('error');
  });

  it('should set status to "fail" for 4xx codes', () => {
    const error = new AppError('Not found', 404);
    expect(error.status).toBe('fail');
  });

  it('should capture stack trace', () => {
    const error = new AppError('Test error', 400);
    expect(error.stack).toBeDefined();
  });
});

describe('BadRequestError', () => {
  it('should default to 400 status', () => {
    const error = new BadRequestError();
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe('Bad request');
  });

  it('should accept custom message', () => {
    const error = new BadRequestError('Invalid input');
    expect(error.message).toBe('Invalid input');
  });
});

describe('UnauthorizedError', () => {
  it('should default to 401 status', () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
  });
});

describe('NotFoundError', () => {
  it('should default to 404 status', () => {
    const error = new NotFoundError();
    expect(error.statusCode).toBe(404);
  });
});

describe('ForbiddenError', () => {
  it('should default to 403 status', () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(403);
  });
});
