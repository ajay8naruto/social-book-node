const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('Mongodb connected to Atlas'))
.catch((error) => console.error('Atlas connection error', error))
