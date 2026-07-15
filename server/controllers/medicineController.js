const Medicine = require('../models/medicineModel');
const MedicineSchedule = require('../models/scheduleModel');

// @desc    Get all medicines for the logged-in user
// @route   GET /api/medicines
// @access  Private
exports.getMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.findByUserId(req.user.id);
    
    // Stitch schedule times to each medicine
    const detailedMedicines = await Promise.all(
      medicines.map(async (med) => {
        const schedules = await MedicineSchedule.findByMedicineId(med.id);
        return {
          ...med,
          // Format dosage_time (e.g. "08:00:00") to simple HH:MM ("08:00")
          schedules: schedules.map(s => s.dosage_time.substring(0, 5))
        };
      })
    );

    res.status(200).json(detailedMedicines);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new medicine and its schedules
// @route   POST /api/medicines
// @access  Private
exports.createMedicine = async (req, res, next) => {
  try {
    const { name, dosage, frequency, instructions, start_date, end_date, stock, threshold, schedules } = req.body;



    const medicineId = await Medicine.create({
      user_id: req.user.id,
      name,
      dosage,
      frequency,
      instructions,
      start_date,
      end_date,
      stock,
      threshold
    });

    // Create schedules
    if (Array.isArray(schedules)) {
      await Promise.all(
        schedules.map(async (time) => {
          await MedicineSchedule.create({
            medicine_id: medicineId,
            dosage_time: time
          });
        })
      );
    }

    const created = await Medicine.findById(medicineId);
    res.status(201).json({
      ...created,
      schedules: schedules || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a medicine and replace its schedules
// @route   PUT /api/medicines/:id
// @access  Private
exports.updateMedicine = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, dosage, frequency, instructions, start_date, end_date, stock, threshold, schedules } = req.body;



    // Verify ownership
    const medicine = await Medicine.findById(id);
    if (!medicine || medicine.user_id !== req.user.id) {
      return res.status(404).json({ message: 'Medicine not found' });
    }

    await Medicine.update(id, {
      name,
      dosage,
      frequency,
      instructions,
      start_date,
      end_date,
      stock,
      threshold
    });

    // Re-create schedules (delete old ones first)
    await MedicineSchedule.deleteByMedicineId(id);
    if (Array.isArray(schedules)) {
      await Promise.all(
        schedules.map(async (time) => {
          await MedicineSchedule.create({
            medicine_id: id,
            dosage_time: time
          });
        })
      );
    }

    const updated = await Medicine.findById(id);
    res.status(200).json({
      ...updated,
      schedules: schedules || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a medicine
// @route   DELETE /api/medicines/:id
// @access  Private
exports.deleteMedicine = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const medicine = await Medicine.findById(id);
    if (!medicine || medicine.user_id !== req.user.id) {
      return res.status(404).json({ message: 'Medicine not found' });
    }

    await Medicine.delete(id);
    res.status(200).json({ message: 'Medicine deleted successfully' });
  } catch (error) {
    next(error);
  }
};
