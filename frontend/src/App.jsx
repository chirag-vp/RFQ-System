import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AuctionList from './pages/AuctionList';
import AuctionDetail from './pages/AuctionDetail';
import CreateRfq from './pages/CreateRfq';
import Profile from './pages/Profile';
import BackButton from './components/BackButton';
import TopNav from './components/TopNav';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="h-screen flex items-center justify-center text-white">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
        <BackButton />
        <TopNav />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/" element={<PrivateRoute><AuctionList /></PrivateRoute>} />
          <Route path="/create-rfq" element={<PrivateRoute><CreateRfq /></PrivateRoute>} />
          <Route path="/rfq/:id" element={<PrivateRoute><AuctionDetail /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
