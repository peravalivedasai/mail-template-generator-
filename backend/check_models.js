require('dotenv').config();

async function listModels() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("❌ No API Key found in .env");
    return;
  }

  console.log("🔍 Checking available models for your API Key...");
  
  try {
    // We use a direct Fetch call to avoid SDK version issues
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.models) {
      console.log("⚠️ No models found. Your key might be restricted.");
      return;
    }

    console.log("\n✅ AVAILABLE MODELS:");
    console.log("------------------------------------------------");
    data.models.forEach(model => {
      // We only care about models that support 'generateContent'
      if (model.supportedGenerationMethods && model.supportedGenerationMethods.includes("generateContent")) {
        console.log(`Model ID: ${model.name.replace("models/", "")}`);
        console.log(`   Description: ${model.description ? model.description.substring(0, 60) + "..." : "No description"}`);
        console.log("------------------------------------------------");
      }
    });

  } catch (error) {
    console.error("❌ FAILED to list models:");
    console.error(error.message);
  }
}

listModels();