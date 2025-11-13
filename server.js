const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Generate single image endpoint
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, model = 'gemini-1.5-flash' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is not configured' });
    }

    // Initialize the model
    const genModel = genAI.getGenerativeModel({ model });

    // Generate content
    const result = await genModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({
      success: true,
      prompt,
      response: text,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating image:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate image'
    });
  }
});

// Bulk generate images endpoint
app.post('/api/generate-bulk', async (req, res) => {
  try {
    const { prompts, model = 'gemini-1.5-flash' } = req.body;

    if (!prompts || !Array.isArray(prompts) || prompts.length === 0) {
      return res.status(400).json({ error: 'Prompts array is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is not configured' });
    }

    const genModel = genAI.getGenerativeModel({ model });
    const results = [];

    // Process each prompt
    for (let i = 0; i < prompts.length; i++) {
      try {
        const prompt = prompts[i];
        const result = await genModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        results.push({
          index: i,
          prompt,
          success: true,
          response: text,
          timestamp: new Date().toISOString()
        });

        // Add a small delay to avoid rate limiting
        if (i < prompts.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error(`Error processing prompt ${i}:`, error);
        results.push({
          index: i,
          prompt: prompts[i],
          success: false,
          error: error.message || 'Failed to generate'
        });
      }
    }

    res.json({
      success: true,
      total: prompts.length,
      results
    });

  } catch (error) {
    console.error('Error in bulk generation:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process bulk generation'
    });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Bulk Image Generator server running on http://localhost:${PORT}`);
  console.log(`📝 Make sure to set your GEMINI_API_KEY in the .env file`);
});
