const { buildPaginationOptions, buildDateRangeFilter } = require('../../src/shared/utils/queryHelpers');

describe('queryHelpers', () => {
  describe('buildPaginationOptions', () => {
    it('should return defaults when no query params', () => {
      const result = buildPaginationOptions({});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
      expect(result.skip).toBe(0);
      expect(result.sort).toEqual({ createdAt: -1 });
    });

    it('should parse page and limit correctly', () => {
      const result = buildPaginationOptions({ page: '3', limit: '50' });
      expect(result.page).toBe(3);
      expect(result.limit).toBe(50);
      expect(result.skip).toBe(100);
    });

    it('should cap limit at 100', () => {
      const result = buildPaginationOptions({ limit: '500' });
      expect(result.limit).toBe(100);
    });

    it('should enforce minimum page of 1', () => {
      const result = buildPaginationOptions({ page: '-1' });
      expect(result.page).toBe(1);
    });

    it('should handle custom sort', () => {
      const result = buildPaginationOptions({ sortBy: 'name', sortOrder: 'asc' });
      expect(result.sort).toEqual({ name: 1 });
    });
  });

  describe('buildDateRangeFilter', () => {
    it('should return empty object when no dates', () => {
      const result = buildDateRangeFilter('createdAt', null, null);
      expect(result).toEqual({});
    });

    it('should add $gte for startDate', () => {
      const result = buildDateRangeFilter('createdAt', '2024-01-01', null);
      expect(result.createdAt.$gte).toBeInstanceOf(Date);
    });

    it('should add both $gte and $lte', () => {
      const result = buildDateRangeFilter('date', '2024-01-01', '2024-12-31');
      expect(result.date.$gte).toBeInstanceOf(Date);
      expect(result.date.$lte).toBeInstanceOf(Date);
    });
  });
});
