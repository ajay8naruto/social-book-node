const express = require('express');
const User = require('../models/user');
const auth = require('../middleware/auth')

const router = new express.Router();

router.post('/create-user', async (req, res) => {
    try {
        const user = new User(req.body)
        await user.save()
        const token = await user.generateAuthToken()
        res.status(201).send({ accessToken: token })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/login-user', async (req, res) => {
    console.log(req.body)
    const { userName, password } = req.body
    try {
        const user = await User.findByCredentials(userName, password)
        const token = await user.generateAuthToken()
        res.send({ accessToken: token })
    } catch (error) {
        res.status(401).send({ message: error.message })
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

module.exports = router
