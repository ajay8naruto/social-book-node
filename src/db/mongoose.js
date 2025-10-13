const mongoose = require('mongoose');
const logger = require('../logger')

mongoose.connect(process.env.MONGO_URI)
.then(() => logger.info('Mongodb connected to Atlas'))
.catch((error) => {
    logger.fatal(error, 'Atlas failed to connect')
})
