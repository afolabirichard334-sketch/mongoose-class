const userModel = require('../models/user');
const bcrypt = require('bcrypt')
const sendEmail =require('../utils/email')
const otpGenerator = require('otp-generator')
const jwt = require('jsonwebtoken');

exports.signUp = async (req, res) => {
  try {
    const {fullName, email, gender, password, age} = req.body;

    const user = await userModel.findOne({email: email.toLowerCase()})

    if(user){
        return res.status(400).json({
        message:`User  with Email: ${email} already exist `
    })
    }
    const salttedRounds = await bcrypt.genSalt(10)
    const hashedPassword =await bcrypt.hash(password, salttedRounds)
     const otp = otpGenerator.generate(6, {toLowerCaseAlphabets:false, upperCaseAlphabets:false, specialChars: false})

    //  const otpExpiresAt = Date.now(Date.now() + 2 * 60 * 1000)

    const data = {  
        fullName,
        email: email.toLowerCase(),
        gender,
        password: hashedPassword,
        age,
        otp,
        // otpExpiresAt
    };
     const newUser = await userModel.create(data);

    const emailContent ={
        name: newUser.fulName,
        email: newUser.email,
        subject: 'Welcome to ZanZibar',
        htmlContent:` htmlContent":"<html><head></head><body><p>Hello, ${newUser.fullName}</p> We are thrilled to have you onboard, Please use the OTP below to verify your account.<br>${otp}</p></body></html>`
    }

    
    
    await sendEmail(emailContent)

     res.status(201).json({
        message: 'User Created successfully',
        data: newUser
    })
  } catch (error) {
      res.status(500).json({
    message: error.message
    })
  }
}

exports.getAllUsers = async (req, res) => {
    try {
        const allUsers = await userModel.find();

        res.status(200).json({
            message: `All users found and the length is: ${allUsers.length}`,
            data: allUsers
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.getOneUser = async (req, res) => {
    try {
        const { id } = req.params
        const oneUser = await userModel.findById(id);

        if (!oneUser) {
            return res.status(400).json({
                message: "User not Found"
            })
        }

        res.status(200).json({
            message: 'One User Retrieved Successfully',
            data: oneUser
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, gender, password, age } = req.body;
        const user = await userModel.findById(id);
        if (!user) {
            return res.status(400).json({
                message: "User not Found"
            })
        }

        if (email && email !== user.email){
            const emailExist = await userModel.findOne({email: email.toLowerCase()})
            if (emailExist) {
                return res.status(404).json({
                    message: 'Email already in use'
                })
            }
        }

        const data = {
            fullName,
            email,
            gender,
            password,
            age
        }

        const updatedUser = await userModel.findByIdAndUpdate(id, data, {new: true})
        res.status(201).json({
            message: 'User Created Successfully',
            data: updatedUser
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if (!user) {
            return res.status(404).json({
                message: "User not Found"
            })
        } 

        const isPasswordCorrect = await bcrypt.compare(password, user.password)
        if (isPasswordCorrect == false) {
            return res.status(400).json({
                message: "Invalid Password",
            })
        }

        if (user.isVerified == false) {
            return res.status(400).json({
                message: "User not Verified, please check your email for the OTP sent to you."
            })
        }

        const token =await jwt.sign({
            id:user._id,
            email: user.email
        }, process.env.JWT_SECRET, {expiresIn: "30 minutes"})

        res.status(200).json({
            message: "Login Successful",
            data: user,
            token
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

// exports.deleteUser = async (req, res) => {
//     try {
//         const {id} = req.params;

//     } catch (error) {
//         res.status(500).json({
//             message: error.message
//         })
//     }
// }

exports.verifyEmail = async (req, res) =>{
    try {
        const {email , otp}= req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

        if(!user) {
            return res.status(404).json({
                message:'User not found'
            })
        }

        if(user.otp !== otp) {
            return res.status(400).json({
                message:'invalid OTP'
            })
        }

        user.isVerified = true;
        user.status = "Active";
        user.otp = null


        // save the  changes  to the Database 
        await user.save()
        
        res.status(200).json({
            message:'Account Verified Successfully',
            data: user
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.forgotPassword = async(req, res) =>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

           if(!user) {
            return res.status(404).json({
                message:'User not found'
            })
        }

        const otp = otpGenerator.generate(6, {upperCaseAlphabets: false, toLowerCaseAlphabets: false, specialChars:false});
         
        const emailContent = {
            subject: 'Password Reset',
            email,
            name:user.fullName,
            htmlContent:` htmlContent":"<html><head></head><body><p>Hello, ${user.fullName}</p> your password reset was initialized, below is your OTP. if you did not initiate this request, please disregard this email <br>${otp}</p></body></html>`
            
        }

        user.otp = otp;
        await sendEmail({emailContent})
        await user.save()

        res.status(200).json({
            message:"Forget password is Successfully"
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.resetPassword = async (req, res) =>{
    try {
        const {email, otp, newPassword, confirmPassword} = req.body;

        const user = await userModel.findOne({email: email.toLowerCase()});
        if(user == null) {
             return res.status(404).json({
                message:'User not found'
            })
        }

        if (user.otp !== otp){
            return res.status(404).json({
                message: "Invalid OTP"
            })
        }

        if (newPassword !== confirmPassword) {
            return res.status(404).json({
                message:"confirm password doen not match"
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)
        user.password = hashedPassword
        user.otp = null
        await user.save()
res.status(200).json({
    message:'password reset successfully'
})

    } catch (error) {
         res.status(500).json({
            message: error.message
        })
    }
        
}