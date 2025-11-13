# Bulk Image Generator - Gemini AI

A modern web application for generating AI-powered content using Google's Gemini API. This tool allows you to generate content from single or multiple prompts in bulk, perfect for content creators, developers, and AI enthusiasts.

## Features

- **Single Generation**: Generate content from a single prompt
- **Bulk Generation**: Process multiple prompts at once
- **Model Selection**: Choose from different Gemini models (Flash, Pro)
- **Real-time Progress**: Track generation progress with visual feedback
- **Results Management**: View, organize, and clear results
- **Modern UI**: Clean, responsive interface with dark theme
- **Error Handling**: Robust error handling and user feedback

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- A Google Gemini API key

## Getting Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key for use in the setup

## Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```

   Edit the `.env` file and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   PORT=3000
   ```

## Usage

### Starting the Server

**Development mode** (with auto-restart):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### Using the Application

1. **Open your browser** and navigate to `http://localhost:3000`

2. **Single Generation Mode**:
   - Enter a single prompt in the textarea
   - Select your preferred model
   - Click "Generate"
   - View the result below

3. **Bulk Generation Mode**:
   - Switch to the "Bulk Generation" tab
   - Enter multiple prompts (one per line)
   - Select your preferred model
   - Click "Generate All"
   - Wait for all prompts to be processed
   - View results below

### Example Prompts

```
A serene mountain landscape at sunset
A futuristic city with flying cars
A cozy coffee shop interior
An underwater scene with colorful coral
A mystical forest with glowing mushrooms
```

## Project Structure

```
bulk-image-generator/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styling
│   └── script.js       # Client-side JavaScript
├── server.js           # Express server with Gemini API integration
├── package.json        # Project dependencies
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## API Endpoints

### GET `/api/health`
Check server health status

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

### POST `/api/generate-image`
Generate content from a single prompt

**Request Body:**
```json
{
  "prompt": "A beautiful sunset",
  "model": "gemini-1.5-flash"
}
```

**Response:**
```json
{
  "success": true,
  "prompt": "A beautiful sunset",
  "response": "Generated content...",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### POST `/api/generate-bulk`
Generate content from multiple prompts

**Request Body:**
```json
{
  "prompts": ["Prompt 1", "Prompt 2", "Prompt 3"],
  "model": "gemini-1.5-flash"
}
```

**Response:**
```json
{
  "success": true,
  "total": 3,
  "results": [
    {
      "index": 0,
      "prompt": "Prompt 1",
      "success": true,
      "response": "Generated content...",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## Available Gemini Models

- **gemini-1.5-flash**: Fast, efficient model for quick generation
- **gemini-1.5-pro**: More capable model for complex tasks
- **gemini-pro**: Standard Gemini model

## Configuration

You can customize the following settings in your `.env` file:

- `GEMINI_API_KEY`: Your Google Gemini API key (required)
- `PORT`: Server port (default: 3000)

## Rate Limiting

The application includes a 1-second delay between bulk requests to avoid rate limiting. You can adjust this in `server.js` if needed:

```javascript
// In the /api/generate-bulk endpoint
await new Promise(resolve => setTimeout(resolve, 1000)); // Adjust delay here
```

## Troubleshooting

### "Gemini API key is not configured"
- Make sure you've created a `.env` file
- Verify your API key is correctly set in the `.env` file
- Restart the server after making changes

### Rate Limit Errors
- Reduce the number of prompts in bulk generation
- Increase the delay between requests in `server.js`
- Check your API quota in Google AI Studio

### Server won't start
- Check if the port is already in use
- Verify all dependencies are installed (`npm install`)
- Check for errors in the console

## Security Notes

- Never commit your `.env` file to version control
- Keep your API key secret and secure
- The `.gitignore` file is configured to exclude sensitive files
- Consider implementing rate limiting for production use

## Development

To contribute or modify the application:

1. Install dependencies: `npm install`
2. Make your changes
3. Test locally: `npm run dev`
4. Submit your changes

## License

MIT License - feel free to use this project for any purpose.

## Support

For issues or questions:
- Check the [Gemini API documentation](https://ai.google.dev/docs)
- Review the troubleshooting section above
- Check your API key and configuration

## Acknowledgments

- Built with [Express.js](https://expressjs.com/)
- Powered by [Google Gemini API](https://ai.google.dev/)
- UI inspired by modern design principles

---

**Happy Generating!** 🎨✨
