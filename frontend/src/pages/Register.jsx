import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      navigate('/');
    } catch (error) {
      alert('Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="glass p-8 rounded-2xl w-96 animate-fade-in shadow-2xl">
        <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Join Platform</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-white" />
          </div>
          <button type="submit" className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg font-semibold text-white hover:opacity-90 transition-opacity shadow-lg shadow-emerald-500/30">Register</button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-400">Already have an account? <Link to="/login" className="text-emerald-400 hover:text-emerald-300">Login</Link></p>
      </div>
    </div>
  );
};

export default Register;
