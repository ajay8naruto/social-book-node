const jwt = require('jsonwebtoken');
const User = require('../models/user');

const SIGNATURE = process.env.JWT_SECRET

const refreshAuth = async (req, res, next) => {
    try {
        const { refreshToken } = req.cookies;
        const payload = jwt.verify(refreshToken, SIGNATURE);
        const user = await User.findOne({ _id: payload.id, 'refreshTokens.refreshToken': refreshToken })
        if (!user) {
            return res.status(401).send({ message: 'Unauthorized' })
        }
        req.user = user;
        req.oldRefreshToken = refreshToken;
        next();
    } catch (error) {
        return res.status(401).send({ message: 'Unauthorized' });
    }
}

module.exports = refreshAuth;
