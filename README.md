# Tishe - E-commerce Platform

A modern e-commerce platform built with React (Frontend) and Node.js/Express (Backend).

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Firebase Authentication
- Razorpay Payment Integration

### Backend
- Node.js with Express
- Firebase Admin SDK
- Razorpay Integration
- CORS enabled

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Firebase project (for authentication)
- Razorpay account (for payments)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd tishe_new
   ```

2. Set up the backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Set up the frontend:
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Start the development servers:
   - In the backend directory: `npm run dev`
   - In the frontend directory: `npm run dev`

## Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=4000

# Razorpay Configuration
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# Firebase Service Account
FIREBASE_SERVICE_ACCOUNT_PATH=path/to/your/firebase-service-account.json
```

### Frontend (.env)
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:4000

# Firebase Configuration
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

## Available Scripts

### Backend
- `npm run dev` - Start the development server with nodemon
- `npm start` - Start the production server

### Frontend
- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build

## Project Structure

```
tishe_new/
├── backend/           # Backend server code
│   ├── src/           # Source files
│   ├── .env           # Environment variables
│   └── package.json   # Dependencies
├── frontend/          # Frontend React application
│   ├── src/           # Source files
│   ├── public/        # Static files
│   ├── .env           # Environment variables
│   └── package.json   # Dependencies
└── README.md          # This file
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
# j-jewellery
