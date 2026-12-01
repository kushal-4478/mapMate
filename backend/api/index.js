import dotenv from 'dotenv';
import app from '../app.js';
import { connectDB } from '../database/mongoDB.js';

dotenv.config({ path: new URL('../config/config.env', import.meta.url) });

let databaseConnection;

const ensureDatabaseConnection = async () => {
  if (!databaseConnection) {
    databaseConnection = connectDB();
  }
  await databaseConnection;
};

export default async function handler(req, res) {
  try {
    await ensureDatabaseConnection();
    return app(req, res);
  } catch (error) {
    console.error('Database initialization failed:', error);
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable'
    });
  }
}
