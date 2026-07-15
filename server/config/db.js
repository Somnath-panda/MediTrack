const mysql = require('mysql2/promise');
require('dotenv').config();

// Create the MySQL pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'meditrack_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Flag to track if we should fall back to mock database
let useMock = false;

// Pre-packaged mock store
const mockDb = {
  users: [],
  medicines: [],
  medicine_schedules: [],
  medicine_history: []
};

// Seed initial mock user to match local fallback token
mockDb.users.push({
  id: 1,
  name: 'Somnath',
  email: 'somna@example.com',
  password: '$2a$10$/VluUF8Iue7EwC8IwKAA9.Pr7ACiu9iABDFzu8xBPyZdWLXv8nacS', // bcrypt hash for 'password123'
  role: 'user',
  created_at: new Date()
});

// Seed initial medicines
mockDb.medicines.push(
  {
    id: 1,
    user_id: 1,
    name: 'Amoxicillin',
    dosage: '500mg',
    frequency: 'Three times daily',
    instructions: 'Take with food, complete full course',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    stock: 12,
    threshold: 5,
    created_at: new Date(Date.now() - 3600000 * 2)
  },
  {
    id: 2,
    user_id: 1,
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Once daily',
    instructions: 'Take in the morning on an empty stomach',
    start_date: new Date().toISOString().split('T')[0],
    end_date: null,
    stock: 3,
    threshold: 7,
    created_at: new Date(Date.now() - 3600000)
  }
);

mockDb.medicine_schedules.push(
  { id: 1, medicine_id: 1, dosage_time: '08:00:00' },
  { id: 2, medicine_id: 1, dosage_time: '14:00:00' },
  { id: 3, medicine_id: 1, dosage_time: '20:00:00' },
  { id: 4, medicine_id: 2, dosage_time: '09:00:00' }
);

// Check database connectivity
pool.getConnection()
  .then((conn) => {
    console.log('Successfully connected to MySQL server.');
    conn.release();
  })
  .catch((err) => {
    console.warn('\x1b[33m%s\x1b[0m', 'MySQL Server Connection Failed (using offline Mock DB): ' + err.message);
    useMock = true;
  });

// Execute a query on the mock database
const runMockQuery = (sql, params = []) => {
  const normalizedSql = sql.replace(/\s+/g, ' ').trim();

  // 1. SELECT * FROM users WHERE email = ?
  if (normalizedSql.includes('SELECT * FROM users WHERE email = ?')) {
    const email = params[0];
    const row = mockDb.users.find((u) => u.email === email);
    return [row ? [row] : []];
  }

  // 2. SELECT id, name, email, role, profile_picture, created_at FROM users WHERE id = ?
  if (normalizedSql.includes('FROM users WHERE id = ?')) {
    const id = params[0];
    const row = mockDb.users.find((u) => u.id === Number(id));
    return [row ? [{ id: row.id, name: row.name, email: row.email, role: row.role, profile_picture: row.profile_picture || null, created_at: row.created_at }] : []];
  }

  // 3. INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)
  if (normalizedSql.startsWith('INSERT INTO users')) {
    const [name, email, password, role] = params;
    const newUser = {
      id: mockDb.users.length + 1,
      name,
      email,
      password,
      role: role || 'user',
      created_at: new Date()
    };
    mockDb.users.push(newUser);
    return [{ insertId: newUser.id }];
  }

  // 4. INSERT INTO medicines
  if (normalizedSql.startsWith('INSERT INTO medicines')) {
    const [user_id, name, dosage, frequency, instructions, start_date, end_date, stock, threshold] = params;
    const newMed = {
      id: mockDb.medicines.length + 1,
      user_id: Number(user_id),
      name,
      dosage,
      frequency,
      instructions: instructions || null,
      start_date,
      end_date: end_date || null,
      stock: Number(stock) || 0,
      threshold: Number(threshold) || 0,
      created_at: new Date()
    };
    mockDb.medicines.push(newMed);
    return [{ insertId: newMed.id }];
  }

  // 5. SELECT * FROM medicines WHERE id = ?
  if (normalizedSql.includes('SELECT * FROM medicines WHERE id = ?')) {
    const id = Number(params[0]);
    const row = mockDb.medicines.find((m) => m.id === id);
    return [row ? [row] : []];
  }

  // 6. SELECT * FROM medicines WHERE user_id = ? ORDER BY created_at DESC
  if (normalizedSql.includes('SELECT * FROM medicines WHERE user_id = ?')) {
    const userId = Number(params[0]);
    const rows = mockDb.medicines
      .filter((m) => m.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return [rows];
  }

  // 7. UPDATE medicines
  if (normalizedSql.startsWith('UPDATE medicines SET')) {
    const [name, dosage, frequency, instructions, start_date, end_date, stock, threshold, id] = params;
    const index = mockDb.medicines.findIndex((m) => m.id === Number(id));
    if (index !== -1) {
      mockDb.medicines[index] = {
        ...mockDb.medicines[index],
        name,
        dosage,
        frequency,
        instructions: instructions || null,
        start_date,
        end_date: end_date || null,
        stock: Number(stock) || 0,
        threshold: Number(threshold) || 0,
        updated_at: new Date()
      };
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 8. DELETE FROM medicines WHERE id = ?
  if (normalizedSql.includes('DELETE FROM medicines WHERE id = ?')) {
    const id = Number(params[0]);
    const initialLength = mockDb.medicines.length;
    mockDb.medicines = mockDb.medicines.filter((m) => m.id !== id);
    // Cascade delete schedules and history
    mockDb.medicine_schedules = mockDb.medicine_schedules.filter((s) => s.medicine_id !== id);
    mockDb.medicine_history = mockDb.medicine_history.filter((h) => h.medicine_id !== id);
    return [{ affectedRows: initialLength - mockDb.medicines.length }];
  }

  // 9. INSERT INTO medicine_schedules
  if (normalizedSql.startsWith('INSERT INTO medicine_schedules')) {
    const [medicine_id, dosage_time] = params;
    const newSched = {
      id: mockDb.medicine_schedules.length + 1,
      medicine_id: Number(medicine_id),
      dosage_time,
      created_at: new Date()
    };
    mockDb.medicine_schedules.push(newSched);
    return [{ insertId: newSched.id }];
  }

  // 10. SELECT * FROM medicine_schedules WHERE medicine_id = ?
  if (normalizedSql.includes('SELECT * FROM medicine_schedules WHERE medicine_id = ?')) {
    const medicineId = Number(params[0]);
    const rows = mockDb.medicine_schedules
      .filter((s) => s.medicine_id === medicineId)
      .sort((a, b) => a.dosage_time.localeCompare(b.dosage_time));
    return [rows];
  }

  // 11. DELETE FROM medicine_schedules WHERE medicine_id = ?
  if (normalizedSql.includes('DELETE FROM medicine_schedules WHERE medicine_id = ?')) {
    const medicineId = Number(params[0]);
    const initialLength = mockDb.medicine_schedules.length;
    mockDb.medicine_schedules = mockDb.medicine_schedules.filter((s) => s.medicine_id !== medicineId);
    return [{ affectedRows: initialLength - mockDb.medicine_schedules.length }];
  }

  // 12. DELETE FROM medicine_schedules WHERE id = ?
  if (normalizedSql.includes('DELETE FROM medicine_schedules WHERE id = ?')) {
    const id = Number(params[0]);
    const initialLength = mockDb.medicine_schedules.length;
    mockDb.medicine_schedules = mockDb.medicine_schedules.filter((s) => s.id !== id);
    return [{ affectedRows: initialLength - mockDb.medicine_schedules.length }];
  }

  // 13. INSERT INTO medicine_history
  if (normalizedSql.startsWith('INSERT INTO medicine_history')) {
    const [medicine_id, schedule_id, status, taken_at, notes] = params;
    const newHist = {
      id: mockDb.medicine_history.length + 1,
      medicine_id: Number(medicine_id),
      schedule_id: Number(schedule_id),
      status: status || 'taken',
      taken_at: taken_at || new Date().toISOString(),
      notes: notes || null
    };
    mockDb.medicine_history.push(newHist);
    return [{ insertId: newHist.id }];
  }

  // 14. SELECT h.*, s.dosage_time FROM medicine_history h JOIN medicine_schedules s ON h.schedule_id = s.id WHERE h.medicine_id = ?
  if (normalizedSql.includes('WHERE h.medicine_id = ?') && normalizedSql.includes('medicine_history')) {
    const medicineId = Number(params[0]);
    const rows = mockDb.medicine_history
      .filter((h) => h.medicine_id === medicineId)
      .map((h) => {
        const sched = mockDb.medicine_schedules.find((s) => s.id === h.schedule_id);
        return {
          ...h,
          dosage_time: sched ? sched.dosage_time : '00:00:00'
        };
      })
      .sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at));
    return [rows];
  }

  // 15. findHistoryByDateRange
  if (normalizedSql.includes('BETWEEN ? AND ?')) {
    const [userId, startDate, endDate] = params;
    const rows = mockDb.medicine_history
      .map((h) => {
        const med = mockDb.medicines.find((m) => m.id === h.medicine_id);
        const sched = mockDb.medicine_schedules.find((s) => s.id === h.schedule_id);
        return {
          ...h,
          medicine_name: med ? med.name : '',
          dosage: med ? med.dosage : '',
          dosage_time: sched ? sched.dosage_time : '00:00:00',
          user_id: med ? med.user_id : null
        };
      })
      .filter((h) => h.user_id === Number(userId) && h.taken_at >= startDate && h.taken_at <= endDate)
      .sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at));
    return [rows];
  }

  // 16. findByUserId (history logs)
  if (normalizedSql.includes('WHERE m.user_id = ?') && normalizedSql.includes('medicine_history')) {
    const userId = Number(params[0]);
    const rows = mockDb.medicine_history
      .map((h) => {
        const med = mockDb.medicines.find((m) => m.id === h.medicine_id);
        const sched = mockDb.medicine_schedules.find((s) => s.id === h.schedule_id);
        return {
          ...h,
          medicine_name: med ? med.name : '',
          dosage: med ? med.dosage : '',
          dosage_time: sched ? sched.dosage_time : '00:00:00',
          user_id: med ? med.user_id : null
        };
      })
      .filter((h) => h.user_id === userId)
      .sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at));
    return [rows];
  }

  // 17. getAdherenceAnalytics
  if (normalizedSql.includes('GROUP BY h.status')) {
    const userId = Number(params[0]);
    const statusCounts = { taken: 0, missed: 0, skipped: 0 };
    mockDb.medicine_history.forEach((h) => {
      const med = mockDb.medicines.find((m) => m.id === h.medicine_id);
      if (med && med.user_id === userId) {
        if (statusCounts[h.status] !== undefined) {
          statusCounts[h.status]++;
        }
      }
    });
    const rows = Object.keys(statusCounts).map((status) => ({
      status,
      count: statusCounts[status]
    }));
    return [rows];
  }

  // 18. UPDATE users
  if (normalizedSql.startsWith('UPDATE users SET')) {
    if (normalizedSql.includes('password = ?')) {
      const [name, profile_picture, password, id] = params;
      const index = mockDb.users.findIndex((u) => u.id === Number(id));
      if (index !== -1) {
        mockDb.users[index].name = name;
        mockDb.users[index].profile_picture = profile_picture;
        mockDb.users[index].password = password;
        return [{ affectedRows: 1 }];
      }
    } else {
      const [name, profile_picture, id] = params;
      const index = mockDb.users.findIndex((u) => u.id === Number(id));
      if (index !== -1) {
        mockDb.users[index].name = name;
        mockDb.users[index].profile_picture = profile_picture;
        return [{ affectedRows: 1 }];
      }
    }
    return [{ affectedRows: 0 }];
  }

  console.warn('Mock DB: Unmatched SQL statement:', sql);
  return [[]];
};

module.exports = {
  query: async (sql, params) => {
    if (useMock) {
      return runMockQuery(sql, params);
    }
    try {
      return await pool.query(sql, params);
    } catch (err) {
      if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.warn('MySQL server offline during execution. Activating Mock DB fallback.');
        useMock = true;
        return runMockQuery(sql, params);
      }
      throw err;
    }
  },
  // Export pool properties if needed by user
  pool
};
