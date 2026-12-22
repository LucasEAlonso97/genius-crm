const { rateLimit } = require('express-rate-limit')

const windowMs = Number(process.env.COUPON_RATE_LIMIT_WINDOW_MS) || 60 * 1000
const limit = Number(process.env.COUPON_RATE_LIMIT_MAX) || 5

const couponRateLimit = rateLimit({
  windowMs,
  limit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const resetTime = req.rateLimit && req.rateLimit.resetTime
    const retryAfter = resetTime
      ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
      : Math.ceil(windowMs / 1000)

    res.setHeader('Retry-After', String(retryAfter))
    res.status(429).json({
      error: `Demasiados registros. Intenta de nuevo en ${retryAfter} segundos.`
    })
  }
})

module.exports = couponRateLimit
