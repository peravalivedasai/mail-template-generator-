require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors()); // This allows your Vercel frontend to talk to this Render backend

// Database Connection
const dbURI = process.env.MONGO_URI;

if (!dbURI) {
    console.error("ERROR: MONGO_URI is not defined in environment variables!");
    process.exit(1); 
}

mongoose.connect(dbURI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    // On Render, if the DB fails, it's better to let the app crash so you can see the error in logs
  });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/templates', require('./routes/templates'));

// Health Check Route (Good for Render to know your app is alive)
app.get('/', (req, res) => {
    res.send('Server is running...');
});

const PORT = process.env.PORT || 5000; // Render will provide the PORT
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));