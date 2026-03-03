/**
 * Standardized API response helper.
 * Always returns consistent JSON shape.
 */
class ApiResponse {
  static success(res, { data = null, message = 'Success', statusCode = 200, meta = null }) {
    const response = {
      success: true,
      message,
      data,
    };
    if (meta) response.meta = meta;
    return res.status(statusCode).json(response);
  }

  static created(res, { data = null, message = 'Created successfully' }) {
    return ApiResponse.success(res, { data, message, statusCode: 201 });
  }

  static noContent(res) {
    return res.status(204).send();
  }

  static paginated(res, { data, page, limit, total, message = 'Success' }) {
    return res.status(200).json({
      success: true,
      message,
      data,
      meta: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  static error(res, { message = 'Internal server error', statusCode = 500, errors = null }) {
    const response = {
      success: false,
      message,
    };
    if (errors) response.errors = errors;
    return res.status(statusCode).json(response);
  }
}

module.exports = ApiResponse;
