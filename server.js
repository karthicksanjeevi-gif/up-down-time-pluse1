// ============================================================
// server.js — Main entry point for UptimePulse
// ============================================================

// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Import routes and services
const urlRoutes = require('./routes/urlRoutes');
const authRoutes = require('./routes/authRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const { startCronJob } = require('./services/monitor');
const { verifySmtpConnection } = require('./services/emailService');

// ----------------------------------------------------------
// Initialize Express app
// ----------------------------------------------------------
const app = express();

// ----------------------------------------------------------
// Middleware
// ----------------------------------------------------------

// Enable CORS (allows frontend to call API from any origin)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files from the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------------------------------------
// API Routes
// ----------------------------------------------------------

// Authentication routes
app.use('/api/auth', authRoutes);

// Mount URL management routes at /api/urls (Protected)
app.use('/api/urls', authMiddleware, urlRoutes);

// Specific route for the detail page
app.get('/details/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'details.html'));
});

// New SaaS pages
app.get('/analytics', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'analytics.html'));
});

app.get('/logs', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'logs.html'));
});

app.get('/settings', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'settings.html'));
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler — must be last
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ----------------------------------------------------------
// Connect to MongoDB and start the server
// ----------------------------------------------------------
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/uptimepulse';

let cachedDb = global.mongoose;
if (!cachedDb) {
  cachedDb = global.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cachedDb.conn) return cachedDb.conn;
  if (!cachedDb.promise) {
    console.log('⏳ Connecting to MongoDB...');
    cachedDb.promise = mongoose.connect(MONGO_URI, { bufferCommands: true })
      .then(mongoose => {
        console.log('✅ MongoDB connected successfully.');
        return mongoose;
      })
      .catch(err => {
        console.error('❌ MongoDB connection failed:', err.message);
        cachedDb.promise = null;
        throw err;
      });
  }
  cachedDb.conn = await cachedDb.promise;
  return cachedDb.conn;
}

if (!process.env.VERCEL) {
  connectToDatabase().then(() => {
    // Start the cron job for periodic URL checks
    startCronJob();

    // Verify SMTP connection for email alerts
    verifySmtpConnection();
      
    // Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 UptimePulse server running at http://localhost:${PORT}`);
    });
  }).catch(err => {
    console.error('Process exit due to DB failure:', err.message);
    process.exit(1);
  });
}

// Export the Express API wrapped in an async function for Vercel Serverless robustness
module.exports = async (req, res) => {
  try {
    // Ensure DB connection is established before serving the request
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error('Serverless Request Error:', error.message);
    
    // Check if it's a localhost MongoDB error in Vercel
    if (process.env.VERCEL && error.message.includes('127.0.0.1')) {
      return res.status(500).send(`
        <h1>Vercel Deployment Error</h1>
        <p><strong>MongoDB Connection Failed:</strong> You need to add your <b>MONGO_URI</b> environment variable in your Vercel Project Settings.</p>
        <p>Currently, it is trying to connect to localhost (127.0.0.1), which does not exist on Vercel.</p>
      `);
    }

    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
};
