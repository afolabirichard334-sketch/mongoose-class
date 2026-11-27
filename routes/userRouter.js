
const router = require('express').Router();

const { signUp, login, getOneUser, getAllUsers, updateUser, verifyEmail, resetPassword, forgotPassword} = require('../controllers/user');
const { authenticate } = require('../middleware/authorization');

router.post('/newUser', signUp);
router.post('/login', login)
router.post('/verify-otp', verifyEmail)
router.get('/getall', authenticate, getAllUsers);
router.get('/getone/:id', getOneUser);
router.patch('/update/:id', updateUser);
router.post('/forgotPassword', forgotPassword)
router.post('/resetPassword', resetPassword)




module.exports = router;