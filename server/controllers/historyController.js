const MedicineHistory = require('../models/historyModel');
const MedicineSchedule = require('../models/scheduleModel');
const Medicine = require('../models/medicineModel');

// @desc    Get all history logs for the logged-in user
// @route   GET /api/history
// @access  Private
exports.getHistory = async (req, res, next) => {
  try {
    const logs = await MedicineHistory.findByUserId(req.user.id);
    
    // Format times for consistency with frontend expectations
    const formattedLogs = logs.map(log => ({
      ...log,
      dosage_time: log.dosage_time.substring(0, 5) // HH:MM
    }));
    
    res.status(200).json(formattedLogs);
  } catch (error) {
    next(error);
  }
};

// @desc    Log a new dose taken or skipped
// @route   POST /api/history
// @access  Private
exports.logDose = async (req, res, next) => {
  try {
    const { medicine_id, dosage_time, status, taken_at, notes } = req.body;

    // 1. Verify ownership of the medicine
    const medicine = await Medicine.findById(medicine_id);
    if (!medicine || medicine.user_id !== req.user.id) {
      return res.status(404).json({ message: 'Medicine not found' });
    }

    // 2. Fetch the corresponding schedule ID for this dosage time
    const schedules = await MedicineSchedule.findByMedicineId(medicine_id);
    const matchedSchedule = schedules.find(s => 
      s.dosage_time.substring(0, 5) === dosage_time.substring(0, 5)
    );

    if (!matchedSchedule) {
      return res.status(400).json({ 
        message: `No schedule time matching "${dosage_time}" found for this medicine.` 
      });
    }

    // 3. Create history entry in database
    const historyId = await MedicineHistory.create({
      medicine_id,
      schedule_id: matchedSchedule.id,
      status,
      taken_at,
      notes
    });

    res.status(201).json({
      id: historyId,
      medicine_id,
      schedule_id: matchedSchedule.id,
      medicine_name: medicine.name,
      dosage: medicine.dosage,
      dosage_time: dosage_time.substring(0, 5),
      taken_at,
      status,
      notes
    });
  } catch (error) {
    next(error);
  }
};
