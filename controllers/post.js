const postModel = require('../models/post')
const userModel = require('../models/user')
const fx = rquire('fx')
const cloudinary = require('../config/cloudinary')



exports.createPost = async(req, res) =>{
   try {
    const {userId} = req.params;
    const {content} = req.body;
    const files = req.files
    const media = []

    if (files.length > 0) {
      const invalidFiles = files.map((file) =>{
        return file.mimetype.startsWith('application/pdf')
      })
      if (invalidFiles.length > 0) {
         files.forEaach (element =>{
            if (fs.existsSync(element.path)) {
               fs.unlinkSync(element.path)
            }


         })
         return res.status(400).json({
            message: 'PDF is not allowed'
         })
      }
    }
     for (const file of files) {
        const result = await cloudinary.uploader.upload(file.path, (error, data) =>{
         if (error){
            res.status(400).json({
               message:"Failed to upload File: " * error.message
            })
         }else{
            return data
         }
        })
        const mediaObject  = {
         imageUrl: result.secure_url,
         imageId: result.secure_id
        }
     }
    const data = {
        content,
        userId
    };

   const newPost = await postModel.create(data)

         res.status(201).json({
        message: 'Post Created successfully',
        data: newPost
    })
   } catch (error) {
      res.status(500).json({
        message: error.message
      })
   }
}

const getOnePost = async (req, res) =>{
   try {
      const {id} = req.params
      const post = await postModel.findById(id).populate('userId')

      if(!post){
         return res.status(404).json({
            message:`Post not found`
         })
      }

      res.status(200).json({
         messsage: `Post found`,
         data: post
      })
   } catch (error) {
    res.status(500).json({
      message:error.message
    })  
   }
}




