const express = require('express');
const User = require('../models/user');
const auth = require('../middleware/auth')
const multer = require('multer')
const path = require('path')
const upload = require('../middleware/upload');
const refreshAuth = require('../middleware/refreshAuth');

const router = new express.Router();

router.post('/create-user', async (req, res) => {
    try {
        const user = new User(req.body)
        await user.save()
        const token = await user.generateAuthToken()
        user.tokens = user.tokens.concat({ token })

        const refreshToken = await user.generateAuthToken('7d')
        user.refreshTokens = user.refreshTokens.concat({ refreshToken })

        await user.save();
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            sameSite: 'None',
            secure: true
        })
        res.status(201).send({ accessToken: token })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/login-user', async (req, res) => {
    const { userName, password } = req.body
    try {
        const user = await User.findByCredentials(userName, password)
        const token = await user.generateAuthToken()
        user.tokens = user.tokens.concat({ token })

        const refreshToken = await user.generateAuthToken('7d')
        user.refreshTokens = user.refreshTokens.concat({ refreshToken })

        await user.save();
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            sameSite: 'None',
            secure: true
        })
        res.send({ accessToken: token })
    } catch (error) {
        res.status(401).send({ message: error.message })
    }
})

router.get('/verify-refresh-token', refreshAuth, async (req, res) => {
    try {
        const user = req.user;
        const token = await user.generateAuthToken()
        user.tokens = user.tokens.concat({ token })

        const refreshToken = await user.generateAuthToken('7d')
        user.refreshTokens = user.refreshTokens.concat({ refreshToken })
        user.refreshTokens = user.refreshTokens.filter((refreshTokenObj) => refreshTokenObj.refreshToken !== req.oldRefreshToken)

        await user.save();

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            sameSite: 'None',
            secure: true
        })
        res.send({ accessToken: token })
    } catch (error) {

    }
})

router.get('/all-users', auth, async (req, res) => {
    try {
        const users = await User.find({})
        res.send(users)
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

router.get('/find-users', auth, async (req, res) => {
    try {
        const searchTerm = req.query.search
        if (!searchTerm) {
            return res.status(400).send({ message: "bad request" })
        }
        const regexPattern = new RegExp(searchTerm, 'i');
        const users = await User.find({ fullName: { $regex: regexPattern } }).select('fullName bio').limit(10)
        res.send(users)
    } catch (error) {
        res.status(400).send({ message: "bad request" })
    }
})

router.get('/refresh', auth, async (req, res) => {
    res.send({ message: "Authorized" })
})

router.get('/check-username', async (req, res) => {
    try {
        const username = req.query.username;
        const user = await User.findOne({ userName: username })
        if (!user) {
            return res.send({ isUnique: true })
        }
        res.send({ isUnique: false })
    } catch (error) {
        res.status(400).send({ message: "Something went wrong" })
    }
})

router.get('/logout', auth, async (req, res) => {
    try {
        const user = req.user;
        user.tokens = user.tokens.filter((tokenObj) => tokenObj.token !== req.token)
        await user.save();
        res.send({ messaage: "logged out" })
    } catch (error) {
        res.status(500).send({ message: "Internal server error" })
    }
})

router.get('/logout-all', auth, async (req, res) => {
    try {
        const user = req.user;
        user.tokens = []
        await user.save();
        res.send({ messaage: "logged out from all devices" })
    } catch (error) {
        res.status(500).send({ message: "Internal server error" })
    }
})

// const storage = multer.diskStorage({
//     destination(req, file, cb) {
//         cb(null, path.join(__dirname, '/uploads'))
//     },
//     filename(req, file, cb) {
//         const extension = path.extname(file.originalname)
//         console.log(extension)
//         cb(null, file.fieldname + 'temp' + extension)
//     }
// })

// const upload = multer({
//     storage: storage,
//     limits: {
//         fileSize: 2 * 1024 * 1024
//     },
//     fileFilter(req, file, cb) {
//         const validTypes = ['image/jpeg', 'image/png']
//         if (validTypes.includes(file.mimetype)) {
//             cb(null, true)
//         } else {
//             cb(new Error("Please upload jpeg or png format image"))
//         }
//     }
// })

router.post('/upload-avatar', upload.single('avatar'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).send("Failed operation")
        }
        res.send({ message: "Image uploaded", url: req.file.path })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/update-avatar', auth, upload.single('avatar'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).send("Failed operation")
        }
        res.send({ message: "Image uploaded", url: req.file.path })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/update-profile', auth, async (req, res) => {
    try {
        const updateFields = Object.keys(req.body)
        updateFields.forEach((fieldToUpdate) => {
            req.user[fieldToUpdate] = req.body[fieldToUpdate]
        })
        await req.user.save();
        res.status(200).send({ messagee: "Updated" })
    } catch (error) {
        res.status(500).send({ message: "Internal server error" })
    }
})

router.post('/update-password', auth, async (req, res) => {
    try {
        const { oldPassword } = req.body

        const user = await User.findByCredentials(req.user.userName, oldPassword)

        if (!user) {
            return res.status(400).send({ message: "Incorrect old password" })
        }
        user.password = req.body.newPassword
        await user.save()
        res.status(200).send({ message: 'Password updated' })
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

module.exports = router
