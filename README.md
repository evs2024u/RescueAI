# RescueAI 🚑🩸

RescueAI is a comprehensive, real-time emergency healthcare and blood donation management ecosystem. It bridges the gap between donors, hospitals, and administrative authorities using AI-powered insights and real-time socket communication.

## 🚀 Key Features

- **Real-time Blood Requests**: Hospitals can create units-specific blood requests that are instantly broadcasted to eligible nearby donors via WebSockets.
- **AI-Powered Analytics**: Integrates Google's Gemini AI for deep insights, trend analysis, and emergency response optimization.
- **Smart Appointment Scheduling**: Integrated scheduling system for donors to book slots at hospitals or donation camps.
- **Live Donor Tracking**: Real-time tracking of active donors and donation status updates.
- **Certification System**: Automated generation and viewing of donation certificates.
- **Interactive Maps**: Leaflet-based maps for visualizing blood banks, active donation camps, and nearby donors.
- **Secure Communication**: Built-in chat system for hospitals and donors to coordinate during emergencies.
- **Comprehensive Admin Dashboard**: Centralized control for managing hospitals, camps, donors, and system health.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS
- **State Management**: React Router DOM (v7)
- **Visuals/Charts**: Recharts, Framer Motion
- **Maps**: Leaflet
- **Communication**: Socket.io-client

### Backend
- **Server**: Node.js with Express
- **Real-time**: Socket.io
- **Database**: MongoDB (Mongoose)
- **AI**: Google Gemini Pro (@google/generative-ai)
- **Authentication**: JWT (JSON Web Tokens) & BcryptJS
- **Email**: Nodemailer

## 📦 Project Structure

```text
RescueAI/
├── public/             # Static assets
├── src/
│   ├── components/     # React UI Components
│   ├── hooks/          # Custom React hooks
│   └── main.jsx        # Frontend entry point
├── controllers/        # Express route handlers
├── model/              # Mongoose schemas
├── routes/             # API route definitions
├── services/           # Background tasks (AI, Schedulers)
├── utils/              # Helper functions
├── server.js           # Express app configuration
├── socketServer.js     # WebSocket server logic
└── index.js            # Main entry point (Developer)
```

## ⚙️ Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/evs2024u/RescueAI.git
   cd RescueAI
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   GEMINI_API_KEY=your_google_gemini_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   VITE_API_URL=http://localhost:5000
   VITE_WS_URL=http://localhost:5000
   VITE_GOOGLE_MAPS_API_KEY=your_gmaps_key
   ```

4. **Run the application**:
   ```bash
   # Runs both frontend and backend concurrently
   npm run dev
   ```

## 📄 API Documentation

- `POST /api/auth/register` - User/Hospital Registration
- `POST /api/auth/login` - Secure Login
- `GET /api/user/profile` - Get User Profile
- `POST /api/blood-requests` - Create Blood Request (Hospitals Only)
- `GET /api/user/nearby` - Find nearby donors using geo-coordinates

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
