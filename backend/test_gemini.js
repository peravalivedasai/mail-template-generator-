require('dotenv').config(); // Load environment variables
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testGemini() {
  console.log("1. Checking API Key...");
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    console.error("❌ ERROR: Missing GEMINI_API_KEY in .env file");
    return;
  }
  console.log("✅ API Key found:", key.substring(0, 5) + "...");

  console.log("2. Connecting to Google...");
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent("Say hello!");
    const response = await result.response;
    const text = response.text();

    console.log("✅ SUCCESS! Gemini replied:", text);
  } catch (error) {
    console.error("❌ FAILURE:");
    console.error(error.message);
  }
}

testGemini();