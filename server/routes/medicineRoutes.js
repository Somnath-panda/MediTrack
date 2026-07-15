const express = require('express');
const router = express.Router();
const medicineController = require('../controllers/medicineController');
const { protect } = require('../middleware/authMiddleware');
const { validateMedicine } = require('../middleware/validationMiddleware');

// Protect all routes under this router
router.use(protect);

router.route('/')
  .get(medicineController.getMedicines)
  .post(validateMedicine, medicineController.createMedicine);

router.route('/:id')
  .put(validateMedicine, medicineController.updateMedicine)
  .delete(medicineController.deleteMedicine);

module.exports = router;
