import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const TopNav = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user || location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="fixed top-6 right-6 z-50 flex gap-4">
      {location.pathname !== '/profile' && (
        <button
          onClick={() => navigate('/profile')}
          className="px-4 py-2 bg-blue-600/80 hover:bg-blue-500 backdrop-blur-sm text-white font-semibold rounded-xl shadow-lg transition-all hover:scale-105"
        >
          Profile
        </button>
      )}
      {location.pathname !== '/' && (
         <button
         onClick={() => navigate('/')}
         className="px-4 py-2 bg-indigo-600/80 hover:bg-indigo-500 backdrop-blur-sm text-white font-semibold rounded-xl shadow-lg transition-all hover:scale-105"
       >
         Dashboard
       </button>
      )}
      <button
        onClick={handleLogout}
        className="px-4 py-2 bg-red-600/80 hover:bg-red-500 backdrop-blur-sm text-white font-semibold rounded-xl shadow-lg transition-all hover:scale-105"
      >
        Logout
      </button>
    </div>
  );
};

export default TopNav;
