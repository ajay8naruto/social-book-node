const multer = require('multer');

const { storage } = require('./cloudinary')

const upload = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter(req, file, cb) {
        const validType = 'image/'
        if (file.mimetype.indexOf(validType) !== -1) {
            cb(null, true)
        } else {
            cb(new Error("Please upload valid image time"))
        }
    }
})

module.exports = upload
