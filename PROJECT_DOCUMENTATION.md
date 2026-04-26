# RFQ System Documentation

## Overview
The Request for Quotation (RFQ) System is a modern, real-time web application that allows buyers to post requests for goods or services, and suppliers to place bids. The platform uses WebSockets to ensure that new bids, auction updates, and closures are broadcasted to all active participants in real time.

## Architecture & Technology Stack
- **Frontend:** React (with Vite), Tailwind CSS for styling, React Router for navigation, Context API for state management.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (via Mongoose ODM).
- **Real-time Communication:** Socket.io.
- **Authentication:** JSON Web Tokens (JWT) stored in LocalStorage.

---

## Core Features

### 1. User Authentication & Authorization
- **Registration & Login:** Users can sign up with an email, name, and password. Passwords are mathematically hashed before storage.
- **JWT Protection:** The application uses JWT tokens to secure API routes. The frontend attaches this token to API requests (via Axios interceptors) to verify user identity.
- **Logout:** Users can securely log out via the global `TopNav` component. Logging out clears the JWT from local storage and ends the active session without interfering with the socket connections.

### 2. Dashboard / Active Auctions
- **Auction Feed:** Users land on an active auctions list showcasing currently open RFQs.
- **Dynamic Statuses:** RFQs visually indicate if they are `ACTIVE` or `CLOSED`.

### 3. RFQ Creation
- **Creation Form:** Authenticated users can create an RFQ by specifying an RFQ Name, Description, Bid Open Time, and Bid Close Time.
- **Validation:** Ensures that bid close times are chronologically valid.

### 4. Real-time Bidding Engine
- **Auction Detail Page:** Upon entering an active auction, a WebSocket connection is established to a specific `rfq_id` room.
- **Placing Bids:** Users can submit bids indicating the quantity and rate.
- **Live Updates:** Bids are immediately broadcasted to all viewers of the auction page without requiring a page refresh.
- **Ranking:** The system automatically sorts and ranks bids, allowing suppliers to see where they stand relative to competitors.

### 5. Automated Auction Closure
- The system periodically evaluates auction deadlines using background utility checks (e.g., `auctionCloser.js`). 
- When `BidCloseTime` passes, the RFQ state is transitioned to `CLOSED`.
- **Winning Bid Logic:** The lowest-priced (or rank 1) bid is identified as the `winningBid`, and the RFQ is updated accordingly.
- **Event Emission:** A Socket.io event (`auctionClosed`) is fired to dynamically lock the frontend interface for viewers.

### 6. User Profile & History
- **Tracking:** Users can navigate to their "My Profile" dashboard.
- **Created RFQs:** Displays a historical list of all RFQs the user has generated.
- **Won Bids:** Displays the auctions where the user emerged as the winning supplier.

---

## Technical Workflows

### Socket.io Integration
- Sockets are modularized (`backend/sockets/socketManager.js`) and attached to the HTTP server.
- The React frontend establishes a connection using the `SocketContext`.
- **Rooms:** Clients `join` a socket room specifically named `rfq_<id>` when viewing an auction. This ensures events (like new bids) are only pushed to relevant users, optimizing bandwidth.
- **Disconnect:** When a user navigates away or logs out, they `leave` the room, preventing memory leaks and orphaned event listeners.

### Data Models
- **User Model:** Stores credentials and a reference array `wonBids`.
- **RFQ Model:** Stores auction metadata (Name, Description, Times, Creator reference, Status).
- **Bid Model:** Links a User (Supplier) to an RFQ with specific offer details (Quantity, Rate, Rank).

### Logout Functionality & Sockets
Logout functionality has been implemented gracefully. It does not conflict with WebSockets. When a user logs out:
1. The frontend clears the `token` from localStorage.
2. The `AuthContext` state sets `user` to `null`.
3. The React Router instantly redirects the user to the Login page.
4. If the user was on an auction page, unmounting the `AuctionDetail` component naturally fires a socket `leave` event (or disconnects), cleanly closing out their active participation without conflicts.
