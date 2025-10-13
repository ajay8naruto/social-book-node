const express = require('express');
const cors = require('cors')
const cookieParser = require('cookie-parser')
require('dotenv').config();
require('./db/mongoose')
require('./db/redisClient')
const userRouter = require('./routers/userRouter')
const postRouter = require('./routers/postRouter')
const commentRouter = require('./routers/commentRouter')
const rateLimit = require('./middleware/rateLimiter')
const logger = require('./logger')

const app = express();
const PORT = process.env.PORT || 7000

// middlewares
app.use(rateLimit)

app.use(cookieParser())

app.use(cors({
    origin: [
        'https://social-book-theta.vercel.app'
    ],
    credentials: true // required for sending cookies over cross origin requests
}))

app.use(express.json()) // parses incoming requests to json

// add routers
app.use('/auth', userRouter)
app.use('/post', postRouter)
app.use('/comment', commentRouter)

app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`)
})
