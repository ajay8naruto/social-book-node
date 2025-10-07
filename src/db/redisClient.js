const redis = require('redis')

const client = redis.createClient({
    url: process.env.REDIS_URL
})

client.on('error', err => {
    console.error('Error', err)
})

client.connect()
    .then(res => {
        console.log('redis connected', res)
    }).catch(err => {
        console.log('redis connection error', err)
    });

module.exports = client;
