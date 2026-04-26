import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { format } from 'date-fns';

const AuctionList = () => {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRfqs = async () => {
      try {
        const res = await api.get('/rfqs');
        setRfqs(res.data);
      } catch (error) {
        console.error('Error fetching RFQs:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRfqs();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Active Auctions</h1>
          <p className="text-slate-400 mt-2">Browse and bid on open requests for quotations.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/create-rfq"
            className="px-6 py-2.5 rounded-xl font-medium transition-all duration-200 bg-emerald-500 text-slate-900 hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            Create RFQ
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {rfqs.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-slate-700/50">
            <svg className="mx-auto h-16 w-16 text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-xl font-medium text-slate-300">No auctions available</h3>
            <p className="text-slate-500 mt-2">Check back later or create a new RFQ.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rfqs.map((rfq) => (
              <Link 
                key={rfq._id} 
                to={`/rfq/${rfq.rfqId}`}
                className="group block bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 transition-all duration-300 hover:bg-slate-800/80 hover:border-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <h2 className="text-xl font-bold text-slate-100 group-hover:text-emerald-400 transition-colors line-clamp-1">{rfq.rfqName}</h2>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${rfq.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'}`}>
                    {rfq.status === 'ACTIVE' ? 'ACTIVE' : 'CLOSED'}
                  </span>
                </div>
                
                {rfq.description && (
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">{rfq.description}</p>
                )}

                <div className="text-sm text-slate-400 space-y-2 relative z-10">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>Closes: {format(new Date(rfq.bidCloseTime), 'MMM dd, HH:mm')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
                    <span className="font-mono text-xs">{rfq.rfqId}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionList;
