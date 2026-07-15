const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');

// Protect all routes under this router
router.use(protect);

router.route('/')
  .get(historyController.getHistory)
  .post(historyController.logDose);

module.exports = router;
