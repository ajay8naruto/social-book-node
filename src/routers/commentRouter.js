const express = require('express');
const Comment = require('../models/comment');
const auth = require('../middleware/auth')

const router = new express.Router();

router.get('/all-comments', async (req, res) => {
    try {
        const comments = await Comment.find({})
        res.send(comments)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/post-comment', auth, async (req, res) => {
    try {
        const comment = new Comment({
            ...req.body,
            user: req.user._id
        })

        await comment.save();
        await comment.populate({
            path: 'user',
            select: 'fullName avatar'
        })
        res.status(201).send({ message: "comment posted", comment })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.get('/get-post-comments', auth, async (req, res) => {
    const postId = req.query.post
    try {
        const comments = await Comment.find({ post: postId })
        await Promise.all(comments.map(async (comment) => {
            await comment.populate({
                path: 'user',
                select: 'fullName avatar'
            })
        }))
        res.send({ comments })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.get('/get-latest-comment', auth, async (req, res) => {
    try {
        const postId = req.query.post;
        const latestComment = await Comment.find({ post: postId }).sort({ createdAt: -1 }).limit(1)
        await Promise.all(latestComment.map(async (comment) => {
            await comment.populate({
                path: 'user',
                select: 'fullName avatar'
            })
        }))
        res.send({ latestComment: latestComment[0] })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router
