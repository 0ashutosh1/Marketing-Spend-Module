const crypto = require('crypto');
const config = require('../../config');
const { UnauthorizedError } = require('../../shared/utils/AppError');
const logger = require('../../shared/utils/logger');

/**
 * Verify Shopify webhook HMAC signature.
 * Must be used with raw body (express.raw()).
 */
const verifyShopifyWebhook = (req, _res, next) => {
  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');

  if (!hmacHeader) {
    logger.warn('Shopify webhook missing HMAC header');
    throw new UnauthorizedError('Missing webhook signature');
  }

  const body = req.rawBody || req.body;
  const rawBody = Buffer.isBuffer(body)
    ? body.toString('utf8')
    : typeof body === 'string'
      ? body
      : JSON.stringify(body);

  const computedHmac = crypto
    .createHmac('sha256', config.shopify.webhookSecret)
    .update(rawBody, 'utf8')
    .digest('base64');

  if (computedHmac !== hmacHeader) {
    logger.warn('Shopify webhook HMAC mismatch');
    throw new UnauthorizedError('Invalid webhook signature');
  }

  // Parse the raw body into JSON so downstream controllers get a proper object
  if (typeof req.body !== 'object' || Buffer.isBuffer(req.body)) {
    req.body = JSON.parse(rawBody);
  }

  next();
};

module.exports = verifyShopifyWebhook;
