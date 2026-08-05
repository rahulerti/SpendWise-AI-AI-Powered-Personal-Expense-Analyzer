# SpendWise AI 💰🤖

> An AI-powered personal expense analyzer that helps you understand your spending habits and make smarter financial decisions.

![SpendWise AI](https://img.shields.io/badge/AI-Powered-blue) ![React](https://img.shields.io/badge/React-18.2-61dafb) ![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688) ![Gemini](https://img.shields.io/badge/Google-Gemini-4285f4)

## 🌟 Features

- **📊 Smart CSV Upload** - Upload your transaction data in CSV format
- **🤖 AI Categorization** - Automatically categorize expenses using Google Gemini AI
- **📈 Interactive Dashboard** - Beautiful charts and visualizations of your spending
- **💬 AI Financial Assistant** - Chat with AI to get insights about your finances
- **📄 AI-Generated Reports** - Comprehensive financial analysis and saving recommendations
- **🎯 Spending Insights** - Identify bad habits and areas to improve
- **📱 Modern UI** - Clean, responsive design built with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **Lucide React** - Icons
- **Vite** - Build tool

### Backend
- **FastAPI** - Python web framework
- **Pandas** - Data processing
- **Google Gemini AI** - AI/ML capabilities
- **Uvicorn** - ASGI server

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **pip** (Python package manager)
- **Google Gemini API Key** ([Get it here](https://makersuite.google.com/app/apikey))

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/username/spendwise-ai.git
cd spendwise-ai

# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
touch .env

# Add your Gemini API key to .env file
echo "GEMINI_API_KEY=your_gemini_api_key_here" > .env

# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

4. Get Your Gemini API Key
Visit Google AI Studio
Sign in with your Google account
Click "Create API Key"
Copy the generated API key
Paste it in backend/.env file:


GEMINI_API_KEY=your_actual_api_key_here

# From backend directory
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python main.py

# From frontend directory (in a new terminal)
cd frontend
npm run dev

http://localhost:5173

📁 Project Structure

spendwise-ai/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── ai_service.py           # AI/Gemini integration
│   ├── csv_processor.py        # CSV data processing
│   ├── requirements.txt        # Python dependencies
│   └── .env                    # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx     # Navigation sidebar
│   │   │   ├── Dashboard.jsx   # Main dashboard
│   │   │   ├── Upload.jsx      # File upload component
│   │   │   ├── Chat.jsx        # AI chat interface
│   │   │   ├── Report.jsx      # Report generation
│   │   │   └── StatCard.jsx    # Stat display card
│   │   ├── services/
│   │   │   └── api.jsx         # API service layer
│   │   ├── App.jsx             # Main app component
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── sample_expenses.csv         # Sample data file
└── README.md