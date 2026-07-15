const db = require('../config/db');

const User = {
  // Query to find user by email
  findByEmail: async (email) => {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  // Query to find user by ID
  findById: async (id) => {
    const [rows] = await db.query('SELECT id, name, email, role, profile_picture, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  },

  // Query to update user profile
  update: async (id, name, profilePicture, password = null) => {
    if (password) {
      await db.query(
        'UPDATE users SET name = ?, profile_picture = ?, password = ? WHERE id = ?',
        [name, profilePicture, password, id]
      );
    } else {
      await db.query(
        'UPDATE users SET name = ?, profile_picture = ? WHERE id = ?',
        [name, profilePicture, id]
      );
    }
    return true;
  },

  // Query to create a new user
  create: async (userData) => {
    const { name, email, password, role } = userData;
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role || 'user']
    );
    return result.insertId;
  }
};

module.exports = User;
