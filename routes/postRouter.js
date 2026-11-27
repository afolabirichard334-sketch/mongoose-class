const router = require('express').Router()

const {createPost} =require('../controllers/post')
const upload = require('../middleware/multer')

router.post('./createpost/:userId', upload.array('media', 15), createPost)

module.exports = router