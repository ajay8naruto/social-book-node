const express = require('express')
const Post = require('../models/post')
const User = require('../models/user')
const auth = require('../middleware/auth')

const router = new express.Router()

// returns posts of current user
router.get('/my-posts', auth, async (req, res) => {
    try {
        // tricky for pagination data, so we will use other approach
        // await req.user.populate({
        //     path: 'posts',
        //     populate: {
        //         path: 'owner',
        //         select: 'fullName'
        //     }
        // })
        // res.send(req.user.posts)

        const totalPosts = await Post.countDocuments({ owner: req.user._id });
        const page = parseInt(req.query.page) || 1
        const limit = 5;
        const skip = (page - 1) * limit
        const posts = await Post.find({ owner: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit)

        await Promise.all(posts.map(async post => {
            await post.populate({
                path: 'owner',
                select: 'fullName avatar'
            })
        }))
        res.send({ posts, hasMore: page * limit < totalPosts })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

// returns posts by all users
router.get('/load-posts', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit
        const posts = await Post.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit)
        const totalPosts = await Post.countDocuments();

        await Promise.all(
            posts.map(async (post) => {
                await post.populate({
                    path: 'owner',
                    select: 'fullName avatar'
                })
            })
        )
        res.send({ posts, hasMore: page * limit < totalPosts })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

// returns posts of specific user
router.get('/load-posts/user/:id', auth, async (req, res) => {
    try {
        const userId = req.params.id
        const user = await User.findOne({ _id: userId })
        if (!user) {
            return res.status(400).send({ message: "bad request" })
        }

        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit
        const posts = await Post.find({ owner: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit)
        const totalPosts = await Post.countDocuments({ owner: userId });

        await Promise.all(
            posts.map(async (post) => {
                await post.populate({
                    path: 'owner',
                    select: 'fullName'
                })
            })
        )
        res.send({ posts, hasMore: page * limit < totalPosts })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.post('/create-post', auth, async (req, res) => {
    try {
        const post = new Post({
            ...req.body,
            owner: req.user._id
        })
        await post.save();
        res.status(201).send({ message: 'Post created' })
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

router.put('/post-like-dislike', auth, async (req, res) => {
    try {
        const postId = req.query.post;
        const post = await Post.findOne({ _id: postId })
        const userId = req.user._id;

        let hasLikedBefore = false;
        post.likes.forEach((ele) => {
            if (ele.user.equals(userId)) {
                hasLikedBefore = true;
            }
        });

        console.log(hasLikedBefore)
        if (hasLikedBefore) { // remove userId
            post.likes = post.likes.filter(ele => !ele.user.equals(userId))
        } else {
            post.likes.push({ user: userId })
        }
        await post.save()
        if (hasLikedBefore) {
            return res.send({ isLiked: false })
        } else {
            return res.send({ isLiked: true})
        }

    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router;
