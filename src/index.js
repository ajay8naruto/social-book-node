const express = require('express');
const cors = require('cors')
require('dotenv').config();
require('./db/mongoose')
const userRouter = require('./routers/userRouter')
const postRouter = require('./routers/postRouter')
const commentRouter = require('./routers/commentRouter')

const app = express();
const PORT = process.env.PORT || 7000

app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://social-book-theta.vercel.app'
    ]
}))

app.use(express.json()) // parses incoming requests to json

// add routers
app.use('/auth', userRouter)
app.use('/post', postRouter)
app.use('/comment', commentRouter)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
