const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const initDatabase = async () => {
  console.log('Initializing MediTrack Database...');
  
  // 1. Connection configuration
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true // Essential for executing multiple DDL queries
  };

  let connection;
  try {
    // 2. Establish connection to MySQL
    connection = await mysql.createConnection(connectionConfig);
    console.log('Connected to MySQL server.');

    // 3. Create database if not exists
    const dbName = process.env.DB_NAME || 'meditrack_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database "${dbName}" checked/created.`);

    // 4. Select the database
    await connection.query(`USE \`${dbName}\`;`);
    console.log(`Using database "${dbName}".`);

    // 5. Read SQL file
    const sqlFilePath = path.join(__dirname, 'schema.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    // 6. Execute DDL statements
    await connection.query(sqlContent);
    console.log('Database tables verified/created successfully from schema.sql.');

    // 7. Execute DDL migrations to ensure stock and threshold columns exist
    try {
      await connection.query(`ALTER TABLE medicines ADD COLUMN stock INT DEFAULT 0;`);
      console.log('Column "stock" added to medicines table.');
    } catch (err) {
      // Column might already exist, ignore error
    }
    try {
      await connection.query(`ALTER TABLE medicines ADD COLUMN threshold INT DEFAULT 0;`);
      console.log('Column "threshold" added to medicines table.');
    } catch (err) {
      // Column might already exist, ignore error
    }
    try {
      await connection.query(`ALTER TABLE users ADD COLUMN profile_picture VARCHAR(255) DEFAULT null;`);
      console.log('Column "profile_picture" added to users table.');
    } catch (err) {
      // Column might already exist, ignore error
    }

  } catch (error) {
    console.error('Error initializing database:', error.message);
    console.warn('MySQL database connection failed. Bypassing database schema creation (using Mock DB).');
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database initialization connection closed.');
    }
  }
};

if (require.main === module) {
  initDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = initDatabase;
