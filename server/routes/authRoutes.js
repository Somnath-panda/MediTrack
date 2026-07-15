const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validationMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, upload.single('profile_picture'), authController.updateProfile);

module.exports = router;
