import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '145.223.21.117',
    user: process.env.DB_USER || 'debian-sys-maint',
    password: process.env.DB_PASSWORD || 'Str0ngP@ssw0rd!',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
  });

  try {
    console.log('🔗 Connecting to MySQL...');
    
    // Create database
    const dbName = process.env.DB_NAME || 'lostnet_db';
    console.log(`📦 Creating database: ${dbName}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database "${dbName}" created/verified`);
    
    // Use the database
    await connection.query(`USE ${dbName}`);
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'src', 'config', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📝 Creating tables...');
    await connection.query(schema);
    console.log('✅ All tables created successfully!');
    
    console.log('\n🎉 Database setup complete!');
    console.log(`   Database: ${dbName}`);
    console.log(`   Host: ${process.env.DB_HOST || '145.223.21.117'}`);
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

setupDatabase();

