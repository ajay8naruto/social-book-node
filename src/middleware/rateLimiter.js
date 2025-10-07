const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMS: 1 * 60 * 1000,
    limit: 100,
    message: 'Too many atttempts',
    standardHeaders: 'draft-8',
    legacyHeaders: false
})

module.exports = limiter
