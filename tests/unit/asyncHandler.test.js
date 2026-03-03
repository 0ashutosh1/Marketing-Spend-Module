const asyncHandler = require('../../src/shared/utils/asyncHandler');

describe('asyncHandler', () => {
  it('should call the handler and resolve', async () => {
    const handler = asyncHandler(async (req, res) => {
      res.json({ ok: true });
    });

    const req = {};
    const res = { json: jest.fn() };
    const next = jest.fn();

    await handler(req, res, next);
    expect(res.json).toHaveBeenCalledWith({ ok: true });
    expect(next).not.toHaveBeenCalled();
  });

  it('should catch errors and pass to next', async () => {
    const error = new Error('Test error');
    const handler = asyncHandler(async () => {
      throw error;
    });

    const req = {};
    const res = {};
    const next = jest.fn();

    await handler(req, res, next);
    expect(next).toHaveBeenCalledWith(error);
  });
});
