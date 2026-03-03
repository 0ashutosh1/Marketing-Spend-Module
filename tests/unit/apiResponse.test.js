const ApiResponse = require('../../src/shared/utils/ApiResponse');

describe('ApiResponse', () => {
  let mockRes;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
  });

  describe('success', () => {
    it('should return 200 with success format', () => {
      ApiResponse.success(mockRes, { data: { id: 1 }, message: 'OK' });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'OK',
        data: { id: 1 },
      });
    });

    it('should include meta when provided', () => {
      ApiResponse.success(mockRes, { data: [], meta: { page: 1 } });
      const call = mockRes.json.mock.calls[0][0];
      expect(call.meta).toEqual({ page: 1 });
    });
  });

  describe('created', () => {
    it('should return 201', () => {
      ApiResponse.created(mockRes, { data: { id: 1 } });
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });
  });

  describe('paginated', () => {
    it('should return correct pagination meta', () => {
      ApiResponse.paginated(mockRes, {
        data: [{}, {}],
        page: 1,
        limit: 20,
        total: 50,
      });
      const call = mockRes.json.mock.calls[0][0];
      expect(call.meta.totalPages).toBe(3);
      expect(call.meta.total).toBe(50);
    });
  });

  describe('error', () => {
    it('should return error format', () => {
      ApiResponse.error(mockRes, { message: 'Failed', statusCode: 400 });
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json.mock.calls[0][0].success).toBe(false);
    });
  });
});
