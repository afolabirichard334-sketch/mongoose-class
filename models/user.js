const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required: true
    },


     email:{
        type: String,
        required:true,
        unique:true
    },
     password:{
        type: String,
        required:true
    },
    age:{
        type: Number,
        required:true
    },
    gender:{
        type: String,
        emum: ['male', 'female'],
        required:true
    },
    status:{
        type: String,
        emum:['Active','Suspended', 'Deleted' , 'inactive'],
        default: 'Inactive'
    },
    posts:[{
        type: mongoose.SchemaTypes.ObjectId  
    }],
    isVerified:{
        type: Boolean,
        default:false
    },
    otp:{
        type: String
    },
     otpExpiresAt:{
        type: Date
    },
},{
    timestamps: true
});

const userModel = mongoose.model('users', userSchema)


module.exports = userModel   