import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide the back button on the login page and the main dashboard
  // because "going back" from the very first pages often closes the app or goes to an empty page.
  if (location.pathname === '/' || location.pathname === '/login') {
    return null;
  }

  return (
    <button
      onClick={() => navigate(-1)}
      className="fixed top-6 left-6 z-50 flex items-center justify-center gap-2 px-4 py-2 bg-slate-800/80 hover:bg-slate-700 backdrop-blur-sm border border-slate-700/50 text-slate-200 rounded-xl shadow-lg transition-all hover:scale-105"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      <span className="font-semibold text-sm">Back</span>
    </button>
  );
};

export default BackButton;
