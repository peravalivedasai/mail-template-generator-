const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const Template = require('../models/Template');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (e) { res.status(401).json({ error: 'Invalid Token' }); }
};

router.use(auth);

// 1. GENERATE (Updated with Strict HTML-Only Prompt)
router.post('/generate', async (req, res) => {
  const { prompt, tone } = req.body;
  
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

  // --- HARD FILTER ---
  const cleanPrompt = prompt.trim().toLowerCase();
  const isNumber = /^\d+$/.test(cleanPrompt);
  const isTooShort = cleanPrompt.length < 3;

  if (isNumber || (isTooShort && !['hi', 'yo'].includes(cleanPrompt))) {
    const errorHtml = "<div style='font-family: sans-serif; padding: 2rem; text-align: center; color: #c62828; background-color: #ffebee; border: 1px solid #ef9a9a; border-radius: 8px;'><h3>⚠️ Request Declined</h3><p>Please provide a clear description.</p></div>";
    
    const newTemplate = new Template({
      userId: req.userId,
      prompt,
      title: "Invalid Request",
      html: errorHtml, 
      metadata: { model: 'hard-filter', tone } 
    });
    await newTemplate.save();
    return res.json(newTemplate);
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // --- UPDATED STRICT SYSTEM INSTRUCTION ---
    const systemInstruction = `
      You are a strictly technical AI engine that generates HTML email code.
      USER PROMPT: "${prompt}"

      RULES:
      1. OUTPUT ONLY HTML. No conversational text, no "Here is your email", no markdown backticks (\`\`\`).
      2. If the prompt is a GREETING (hi, hello), return a fixed welcome HTML block.
      3. If the prompt is INVALID (math, code, facts), return a fixed error HTML block.
      4. If the prompt is an EMAIL REQUEST, generate the email body HTML.

      EXECUTION:

      **CASE A: GREETING**
      Return strictly:
      "<div style='font-family: sans-serif; padding: 2rem; color: #0047BA;'><h3>👋 Hello!</h3><p>I am your smart email assistant. Try asking: <em>'Write a formal resignation letter'</em>.</p></div>"

      **CASE B: INVALID REQUEST** (Math, Coding, General Knowledge)
      Return strictly:
      "<div style='font-family: sans-serif; padding: 2rem; text-align: center; color: #c62828; background-color: #ffebee; border: 1px solid #ef9a9a; border-radius: 8px;'><h3>⚠️ Request Declined</h3><p>I am designed to generate <strong>emails only</strong>.</p></div>"

      **CASE C: EMAIL GENERATION**
      - Role: Expert Email Drafter.
      - Tone: ${tone || 'Professional'}.
      - Requirement: Generate the email content wrapped in a clean <div> structure with inline CSS.
      - IMPORTANT: Do not include the Subject line inside the HTML body.
      - FINAL OUTPUT: Just the raw HTML code. Start with <div and end with </div>.
    `;

    const result = await model.generateContent(systemInstruction);
    const response = await result.response;
    
    // Cleanup: Even with strict prompting, we double-check programmatically
    let text = response.text();
    text = text.replace(/^```html/, '').replace(/^```/, '').replace(/```$/, '').trim();
    
    // Determine Title
    let title = "Generated Email";
    if (text.includes("👋 Hello")) title = "Greeting";
    else if (text.includes("Request Declined")) title = "Invalid Request";
    else title = prompt.length > 30 ? `${prompt.substring(0, 30)}...` : prompt;

    const newTemplate = new Template({
      userId: req.userId,
      prompt,
      title,
      html: text, 
      metadata: { model: 'gemini-2.5-flash', tone } 
    });

    await newTemplate.save();
    res.json(newTemplate);

  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: 'Failed to generate content.' });
  }
});

// 2. GET HISTORY
router.get('/', async (req, res) => {
  try {
    const templates = await Template.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(templates);
  } catch (err) { res.status(500).json({ error: 'Failed to fetch history' }); }
});

// 3. SEND EMAIL (Single/Multiple Logic)
router.post('/send', async (req, res) => {
  const { templateId, recipient, appPassword, subject, fromEmail, mode = 'single' } = req.body;
  try {
    const template = await Template.findOne({ _id: templateId, userId: req.userId });
    if (!template) return res.status(404).json({ error: 'Template not found' });
    if (!fromEmail || !appPassword) return res.status(400).json({ error: 'Missing credentials' });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: fromEmail, pass: appPassword }
    });

    const recipientList = recipient.split(',').map(email => email.trim()).filter(e => e);

    if (mode === 'multiple') {
      let successCount = 0;
      for (const singleRecipient of recipientList) {
        try {
          await transporter.sendMail({
            from: fromEmail,
            to: singleRecipient,
            subject: subject || template.title,
            html: template.html
          });
          successCount++;
        } catch (e) { console.error(`Failed to send to ${singleRecipient}`); }
      }
      res.json({ ok: true, message: `Sent ${successCount} individual emails!` });
    } else {
      await transporter.sendMail({
        from: fromEmail,
        to: recipientList,
        subject: subject || template.title,
        html: template.html
      });
      res.json({ ok: true, message: 'Group email sent successfully' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send. Check App Password.' });
  }
});

module.exports = router;