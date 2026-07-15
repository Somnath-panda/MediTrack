const db = require('../config/db');

const Medicine = {
  // Create a new medicine
  create: async (medicineData) => {
    const { user_id, name, dosage, frequency, instructions, start_date, end_date, stock, threshold } = medicineData;
    const [result] = await db.query(
      'INSERT INTO medicines (user_id, name, dosage, frequency, instructions, start_date, end_date, stock, threshold) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [user_id, name, dosage, frequency, instructions, start_date, end_date || null, stock || 0, threshold || 0]
    );
    return result.insertId;
  },

  // Find medicine by id
  findById: async (id) => {
    const [rows] = await db.query('SELECT * FROM medicines WHERE id = ?', [id]);
    return rows[0];
  },

  // Find all medicines for a specific user
  findByUserId: async (userId) => {
    const [rows] = await db.query('SELECT * FROM medicines WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    return rows;
  },

  // Update a medicine
  update: async (id, medicineData) => {
    const { name, dosage, frequency, instructions, start_date, end_date, stock, threshold } = medicineData;
    const [result] = await db.query(
      'UPDATE medicines SET name = ?, dosage = ?, frequency = ?, instructions = ?, start_date = ?, end_date = ?, stock = ?, threshold = ? WHERE id = ?',
      [name, dosage, frequency, instructions, start_date, end_date || null, stock || 0, threshold || 0, id]
    );
    return result.affectedRows > 0;
  },

  // Delete a medicine (foreign key cascades will delete schedules and history logs automatically)
  delete: async (id) => {
    const [result] = await db.query('DELETE FROM medicines WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Medicine;
