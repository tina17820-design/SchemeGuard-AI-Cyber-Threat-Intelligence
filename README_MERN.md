# MERN Stack Fake Scheme Detector

This is a production-ready Web Application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features
- Smart Detection Engine (URL & Message analysis)
- Premium UI with Tailwind CSS and Framer Motion
- JWT Authentication
- Advanced Analytics Dashboard
- Role-based Admin Panel
- Search, Filter, and Export to CSV functionality
- Rate Limiting, Helmet Security

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB running locally or a MongoDB Atlas URI

### 1. Backend Setup
```bash
cd mern-backend
npm install
# Copy .env.example to .env and configure MONGO_URI if necessary
npm run dev
```

### 2. Frontend Setup
```bash
cd mern-frontend
npm install
npm run dev
```

### 3. Testing
You can import the `postman_collection.json` into Postman to test the APIs.

### Deployment
To run the backend in a container:
```bash
cd mern-backend
docker build -t fake-scheme-backend .
docker run -p 5000:5000 --env-file .env fake-scheme-backend
```

For the frontend:
```bash
cd mern-frontend
npm run build
```
Then host the `dist/` folder on Netlify, Vercel, or Nginx.
