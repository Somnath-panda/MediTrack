const db = require('../config/db');

const MedicineSchedule = {
  // Create a new dosage time schedule for a medicine
  create: async (scheduleData) => {
    const { medicine_id, dosage_time } = scheduleData;
    const [result] = await db.query(
      'INSERT INTO medicine_schedules (medicine_id, dosage_time) VALUES (?, ?)',
      [medicine_id, dosage_time]
    );
    return result.insertId;
  },

  // Get all schedules for a specific medicine
  findByMedicineId: async (medicineId) => {
    const [rows] = await db.query(
      'SELECT * FROM medicine_schedules WHERE medicine_id = ? ORDER BY dosage_time ASC',
      [medicineId]
    );
    return rows;
  },

  // Delete all schedules for a specific medicine
  deleteByMedicineId: async (medicineId) => {
    const [result] = await db.query('DELETE FROM medicine_schedules WHERE medicine_id = ?', [medicineId]);
    return result.affectedRows;
  },

  // Delete a specific schedule
  delete: async (id) => {
    const [result] = await db.query('DELETE FROM medicine_schedules WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = MedicineSchedule;
