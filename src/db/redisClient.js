const redis = require('redis');
const logger = require('../logger');

const client = redis.createClient({
    url: process.env.REDIS_URL
})

client.on('error', err => {
    logger.error(err, 'Redis client error event')
})

client.connect()
    .then(res => {
        logger.info('Redis client connected')
    }).catch(err => {
        logger.error(err, 'Redis client failed to connect')
    });

module.exports = client;
