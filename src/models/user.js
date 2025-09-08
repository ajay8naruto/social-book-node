const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const SIGNATURE = process.env.JWT_SECRET

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    fullName: {
        type: String,
        required: true
    },
    bio: {
        type: String
    },
    tokens: [{
        token: {
            type: String,
            required: true
        }
    }],
    avatar: {
        type: String
    },
    refreshTokens: [{
        refreshToken: {
            type: String,
            required: true
        }
    }]
})

userSchema.virtual('posts', {
    ref: 'Post',
    localField: '_id',
    foreignField: 'owner'
})

// available for User model
// for checking username and password is correct or not
userSchema.statics.findByCredentials = async function (userName, password) {
    const user = await User.findOne({ userName })
    if (!user) {
        throw new Error('Incorrect username or password')
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password)
    if (!isPasswordMatch) {
        throw new Error('Incorrect username or password')
    }
    return user;
}

// available for instance of User i.e., user
// for generating auth token on login or creating a user
userSchema.methods.generateAuthToken = async function (expiryPeriod = '30 minutes') {
    const user = this;
    const token = jwt.sign({
        sub: user.userName,
        fullName: user.fullName,
        id: user._id,
        bio: user.bio,
        avatar: user.avatar
    }, SIGNATURE, {
        expiresIn: expiryPeriod
    })
    return token;
}

// for an instance of user, a middleware
// for hashing password before saving, as findOneAndUpdate bypasses mongoose
userSchema.pre('save', async function (next) {
    const user = this;
    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8)
    }
    next()
})

const User = mongoose.models.User || mongoose.model('User', userSchema)

module.exports = User
