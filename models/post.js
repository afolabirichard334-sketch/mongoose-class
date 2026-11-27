const mongoose = require('mongoose')

const postSchema = new mongoose.Schema({
    userId:{
        type: String,
        required: true
    },
    content:{
        // type:mongoose.Schema.Types.ObjectId
        type: mongoose.SchemaTypes.ObjectId,
        ref:'Users',
        require: true

    },
    media:[{
        imageurl: {type: String},
        imageId: {type: String}
    }]
},{
    timestamps: true
});

const postModel = mongoose.model('Posts', postSchema)


module.exports = postModel  
