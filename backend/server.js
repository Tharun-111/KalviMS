const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const mongoose = require('mongoose');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => res.json({ message: '🎓 KalviMS API is running' }));

app.get('/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'unavailable' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/materials', require('./routes/materials'));
app.use('/api/marks', require('./routes/marks'));
app.use('/api/users', require('./routes/users'));

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Global error handler
app.use(errorHandler);

async function start() {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]?.trim());
  if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL?.trim()) missing.push('CLIENT_URL');
  if (missing.length) {
    console.error(`Missing required configuration: ${missing.join(', ')}`);
    process.exitCode = 1;
    return;
  }
  if (process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be at least 32 characters.');
    process.exitCode = 1;
    return;
  }
  try {
    await connectDB();
  } catch {
    console.error('MongoDB is not ready. Check the service connection and database configuration.');
    process.exitCode = 1;
    return;
  }
  const port = process.env.PORT || 5000;
  app.listen(port, '0.0.0.0', () => console.log(`Server running on port ${port}`));
}

if (require.main === module) start();
module.exports = { app, start };
