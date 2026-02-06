
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user && user.isVerified) return res.status(400).json({ error: 'User already exists' });
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (user && !user.isVerified) {
      user.name = name;
      user.password = hashedPassword;
      user.otp = otp;
      await user.save();
    } else {
      user = new User({ name, email, password: hashedPassword, otp });
      await user.save();
    }

    // Send OTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.SYSTEM_EMAIL, pass: process.env.SYSTEM_EMAIL_PASS }
    });

    await transporter.sendMail({
      from: process.env.SYSTEM_EMAIL,
      to: email,
      subject: 'Verification Code',
      text: `Your OTP is: ${otp}`
    });

    res.json({ message: 'OTP sent' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });
  if (!user || user.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
  
  user.isVerified = true;
  user.otp = undefined;
  await user.save();
  res.json({ message: 'Verified' });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !user.isVerified) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;