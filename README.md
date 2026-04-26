# RFQ System

A real-time Request for Quotation (RFQ) and Bidding system built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io.

## Prerequisites

- Node.js (v16 or higher recommended)
- MongoDB (running locally on port 27017 or a MongoDB Atlas connection string)

## Setup and Installation

### 1. Clone the repository
Ensure you have the project files locally.

### 2. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rfq_system
JWT_SECRET=your_super_secret_jwt_key
```
*(Adjust the MONGO_URI if you are using a cloud database)*

Start the backend server:
```bash
npm run dev
```
The server should start on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal window and navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The React app will typically be available at `http://localhost:5173`.

## Key Features at a Glance
- **User Authentication:** Secure signup, login, and logout.
- **RFQ Creation:** Detailed request definitions including title, times, and descriptions.
- **Real-Time Bidding:** WebSocket-powered live bid updates.
- **Automated Auction Closing:** Time-based auction closures.
- **Profile Dashboard:** View created RFQs and won bids.

See `PROJECT_DOCUMENTATION.md` for a comprehensive overview of how the system works.
