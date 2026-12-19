# 🤖 GoGo AI

GoGo AI is a modern web-based AI assistant designed to provide intelligent, real-time conversations through both text and voice. It can listen to users, understand natural language, generate AI-powered responses, and speak back using human-like voice synthesis.

## ✨ Features

* 🎤 Real-time Voice Recognition (Speech-to-Text)
* 🔊 AI Voice Responses (Text-to-Speech)
* 💬 Intelligent AI Chat Interface
* 🌐 Web-Based and Fully Responsive Design
* 🧠 AI-Powered Conversations
* 🌙 Modern and User-Friendly UI
* 📱 Mobile and Desktop Compatible
* ⚡ Fast and Lightweight Performance
* 🔒 Secure API Integration
* 🌍 Multilingual Support

## 🚀 Demo

Live Demo: Add your deployment link here

## 🛠️ Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* JavaScript (ES6+)

### AI & APIs

* Google Gemini API
* ElevenLabs Text-to-Speech API (server-side Vercel function)
* Web Speech API (speech recognition and fallback TTS)

### Deployment

* Vercel
* Netlify

## 📸 Screenshots

Add screenshots of your application here.

## ⚙️ Installation

Clone the repository:

```bash
git clone https://github.com/Atharv-0700/GoGo_AI.git
```

Navigate to the project folder:

```bash
cd GoGo_AI
```

Install dependencies:

```bash
npm install
```

Create a `.env` file and add your API key:

```env
VITE_GEMINI_API_KEY=your_api_key_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
# Optional: override the default Rachel voice
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

Start the development server:

```bash
npm run dev
```

## 🎯 How It Works

1. User types a message or speaks through the microphone.
2. Speech is converted into text using Speech Recognition.
3. The text is sent to the AI model.
4. AI generates an intelligent response.
5. The response is displayed in the chat interface.
6. The AI speaks the response using ElevenLabs neural TTS; browser speech synthesis is used as a fallback.

## 🔮 Future Enhancements

* AI Avatar Support
* Chat History Storage
* Image Generation
* File Upload and Analysis
* Custom Voice Selection
* Emotion Detection
* Multi-Agent Conversations

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push to the branch.
5. Open a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Developer

Developed with ❤️ by **Atharva Gogawale**

GitHub: https://github.com/Atharv-0700

---

**GoGo AI — Your Intelligent Voice-Powered AI Companion.**
