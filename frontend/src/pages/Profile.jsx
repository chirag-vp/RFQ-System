import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { format } from 'date-fns';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [createdRfqs, setCreatedRfqs] = useState([]);
  const [wonBids, setWonBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [rfqsRes, bidsRes] = await Promise.all([
          api.get('/rfqs/my'),
          api.get('/bids/won')
        ]);
        setCreatedRfqs(rfqsRes.data);
        setWonBids(bidsRes.data);
      } catch (error) {
        console.error('Failed to fetch profile data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center animate-pulse text-slate-400">Loading Profile Data...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in space-y-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700/50 pb-6">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">My Dashboard</h1>
          <p className="text-slate-400 mt-2 font-mono">Welcome back, {user?.name}</p>
        </div>
        <Link to="/" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700/50 flex items-center gap-2 shadow-lg">
          Browse Auctions
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Left Column: Created RFQs */}
        <div className="glass p-8 rounded-3xl border-t border-blue-500/20 shadow-xl shadow-blue-500/5">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">📦</span>
            RFQs Conducted
          </h2>
          
          <div className="space-y-4">
            {createdRfqs.length === 0 ? (
              <p className="text-slate-500 py-4 text-center">You haven't conducted any RFQs yet.</p>
            ) : (
              createdRfqs.map(rfq => (
                <div key={rfq._id} className="p-5 bg-slate-800/40 border border-slate-700/50 rounded-2xl hover:bg-slate-700/40 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <Link to={`/rfq/${rfq.rfqId}`} className="text-lg font-bold text-slate-200 hover:text-blue-400 transition-colors">
                      {rfq.rfqName}
                    </Link>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${rfq.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-700 text-slate-400'}`}>
                      {rfq.status === 'FORCE_CLOSED' ? 'CLOSED' : rfq.status}
                    </span>
                  </div>
                  
                  <div className="mt-4 text-sm text-slate-400 flex justify-between items-center">
                    <span>{rfq.status === 'ACTIVE' ? 'Closes:' : 'Closed:'} {format(new Date(rfq.bidCloseTime), 'MMM dd, HH:mm')}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${rfq.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                      {rfq.status === 'ACTIVE' ? 'Live' : 'Closed'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Won Bids */}
        <div className="glass p-8 rounded-3xl border-t border-emerald-500/20 shadow-xl shadow-emerald-500/5">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">🏆</span>
            Bids Won
          </h2>
          
          <div className="space-y-4">
            {wonBids.length === 0 ? (
              <p className="text-slate-500 py-4 text-center">You haven't won any closed auctions yet.</p>
            ) : (
              wonBids.map(bid => (
                <div key={bid._id} className="p-5 bg-gradient-to-r from-slate-800/40 to-slate-800/80 border border-emerald-500/20 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <Link to={`/rfq/${bid.rfqId}`} className="text-lg font-bold text-slate-200 hover:text-emerald-400 transition-colors">
                        {bid.rfqDetails?.rfqName || 'Unknown RFQ'}
                      </Link>
                      <span className="block text-xs text-slate-400 mt-1 font-mono">ID: {bid.rfqId}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-xl font-mono font-black text-emerald-400">${bid.totalPrice.toFixed(2)}</span>
                      <span className="text-xs text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full mt-1 inline-block">Rank 1</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
                    <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
                      <span className="block text-slate-500 text-xs">Closed On</span>
                      <span className="text-slate-300">{bid.rfqDetails ? format(new Date(bid.rfqDetails.bidCloseTime), 'MMM dd, yyyy') : 'N/A'}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
                      <span className="block text-slate-500 text-xs">Carrier Details</span>
                      <span className="text-slate-300 truncate block" title={bid.carrierName || 'Self'}>{bid.carrierName || 'Self'}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
