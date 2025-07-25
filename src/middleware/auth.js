const jwt = require('jsonwebtoken');
const User = require('../models/user');

const SIGNATURE = '635e18112b64dbb7acd4be7dc287fb591db89ecab9124d8c81bf09d51bdf758f'

// for extracting jwt from header and checking whether it's valid or not
const auth = async function (req, res, next) {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const payload = jwt.verify(token, SIGNATURE);
        const user = await User.findOne({ _id: payload.id, 'tokens.token': token })
        if (!user) {
            return res.status(401).send({ message: 'Unauthorized' })
        }
        req.user = user;
        req.token = token;
        next()
    } catch (error) {
        return res.status(401).send({ message: 'Unauthorized' })
    }
}

module.exports = auth
