const express = require('express')
const Post = require('../models/post')
const User = require('../models/user')
const auth = require('../middleware/auth')
// const NodeCache = require('node-cache')
const client = require('../db/redisClient');

// const myCache = new NodeCache({ stdTTL: 60, checkperiod: 120 })
const router = new express.Router()

// function serializeForCache(data) {
//     return JSON.stringify(
//         JSON.parse(
//             JSON.stringify(data, (key, value) => {
//                 if (value && typeof value === 'object' && value._bsontype === 'ObjectID') {
//                     return value.toString()
//                 }
//                 return value
//             })
//         )
//     )
// }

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
        let posts;
        if (page === 1) {
            const dataFromCache = await client.get('posts:latest');
            if (dataFromCache) {
                posts = JSON.parse(dataFromCache)
                posts = posts.map(ele => new Post(ele))
            } else {
                posts = await Post.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit)
                await client.set('posts:latest', JSON.stringify(posts), { EX: 60 })
            }
        } else {
            posts = await Post.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit)
        }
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

        if (hasLikedBefore) { // remove userId
            post.likes = post.likes.filter(ele => !ele.user.equals(userId))
        } else {
            post.likes.push({ user: userId })
        }
        await post.save()
        if (hasLikedBefore) {
            return res.send({ isLiked: false })
        } else {
            return res.send({ isLiked: true })
        }

    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router;
