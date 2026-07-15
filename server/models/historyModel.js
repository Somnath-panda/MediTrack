const db = require('../config/db');

const MedicineHistory = {
  // Create a tracking record
  create: async (historyData) => {
    const { medicine_id, schedule_id, status, taken_at, notes } = historyData;
    const [result] = await db.query(
      'INSERT INTO medicine_history (medicine_id, schedule_id, status, taken_at, notes) VALUES (?, ?, ?, ?, ?)',
      [medicine_id, schedule_id, status || 'taken', taken_at || new Date(), notes || null]
    );
    return result.insertId;
  },

  // Get history logs for a specific medicine
  findByMedicineId: async (medicineId) => {
    const [rows] = await db.query(
      'SELECT h.*, s.dosage_time FROM medicine_history h JOIN medicine_schedules s ON h.schedule_id = s.id WHERE h.medicine_id = ? ORDER BY h.taken_at DESC',
      [medicineId]
    );
    return rows;
  },

  // Get user history logs within a date range
  findHistoryByDateRange: async (userId, startDate, endDate) => {
    const [rows] = await db.query(
      `SELECT h.*, m.name AS medicine_name, m.dosage, s.dosage_time 
       FROM medicine_history h 
       JOIN medicines m ON h.medicine_id = m.id 
       JOIN medicine_schedules s ON h.schedule_id = s.id 
       WHERE m.user_id = ? AND h.taken_at BETWEEN ? AND ? 
       ORDER BY h.taken_at DESC`,
      [userId, startDate, endDate]
    );
    return rows;
  },

  // Get all history logs for a specific user
  findByUserId: async (userId) => {
    const [rows] = await db.query(
      `SELECT h.*, m.name AS medicine_name, m.dosage, s.dosage_time 
       FROM medicine_history h 
       JOIN medicines m ON h.medicine_id = m.id 
       JOIN medicine_schedules s ON h.schedule_id = s.id 
       WHERE m.user_id = ? 
       ORDER BY h.taken_at DESC`,
      [userId]
    );
    return rows;
  },

  // Get adherence counts/analytics for a user
  getAdherenceAnalytics: async (userId) => {
    const [rows] = await db.query(
      `SELECT h.status, COUNT(*) as count 
       FROM medicine_history h 
       JOIN medicines m ON h.medicine_id = m.id 
       WHERE m.user_id = ? 
       GROUP BY h.status`,
      [userId]
    );
    return rows;
  }
};

module.exports = MedicineHistory;
