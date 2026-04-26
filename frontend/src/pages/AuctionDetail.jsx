import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { SocketContext } from '../context/SocketContext';
import { format, differenceInSeconds } from 'date-fns';

const AuctionDetail = () => {
  const { id } = useParams();
  const socket = useContext(SocketContext);
  const [rfq, setRfq] = useState(null);
  const [bids, setBids] = useState([]);
  const [logs, setLogs] = useState([]);
  const [timeLeft, setTimeLeft] = useState('');

  // Bid Form state
  const [carrierName, setCarrierName] = useState('');
  const [freightCharges, setFreightCharges] = useState('');
  const [originCharges, setOriginCharges] = useState('');
  const [destinationCharges, setDestinationCharges] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const rfqRes = await api.get(`/rfqs/${id}`);
        setRfq(rfqRes.data);
        const bidsRes = await api.get(`/bids/${id}`);
        setBids(bidsRes.data);
        const logsRes = await api.get(`/bids/${id}/logs`);
        setLogs(logsRes.data);
      } catch (error) {
        console.error('Failed to fetch data', error);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (socket && rfq) {
      socket.emit('join_rfq', id);

      socket.on('bidPlaced', (newBid) => {
        // We will rely on rankingUpdated to get the full sorted list, 
        // but this could be useful for specific notifications.
      });

      socket.on('rankingUpdated', (updatedBids) => {
        setBids(updatedBids);
      });

      socket.on('auctionExtended', ({ newCloseTime, reason }) => {
        setRfq(prev => ({ ...prev, bidCloseTime: newCloseTime }));
        // alert(`Auction extended! Reason: ${reason}`);
      });

      socket.on('auctionClosed', (closedRfq) => {
        setRfq(closedRfq);
      });

      socket.on('logsUpdated', (recentLogs) => {
        setLogs(recentLogs);
      });

      return () => {
        socket.emit('leave_rfq', id);
        socket.off('bidPlaced');
        socket.off('rankingUpdated');
        socket.off('auctionExtended');
        socket.off('auctionClosed');
        socket.off('logsUpdated');
      };
    }
  }, [socket, rfq, id]);

  useEffect(() => {
    if (!rfq) return;

    const timer = setInterval(() => {
      const now = new Date();
      const closeTime = new Date(rfq.bidCloseTime);
      const startTime = new Date(rfq.bidStartTime);

      if (now < startTime) {
        setTimeLeft('Starts in: ' + formatTimeDiff(startTime, now));
      } else if (now > closeTime || rfq.status === 'CLOSED' || rfq.status === 'FORCE_CLOSED') {
        setTimeLeft('Auction Closed');
        clearInterval(timer);
      } else {
        setTimeLeft(formatTimeDiff(closeTime, now));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [rfq]);

  const formatTimeDiff = (future, past) => {
    const diff = differenceInSeconds(future, past);
    if (diff <= 0) return '00:00:00';
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bids', {
        rfqId: id,
        carrierName,
        freightCharges: Number(freightCharges),
        originCharges: Number(originCharges),
        destinationCharges: Number(destinationCharges)
      });
      // Clear form
      setFreightCharges('');
      setOriginCharges('');
      setDestinationCharges('');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to place bid');
    }
  };

  if (!rfq) return <div className="p-8 text-center animate-pulse">Loading...</div>;

  const isAuctionActive = rfq.status === 'ACTIVE' && new Date() >= new Date(rfq.bidStartTime) && new Date() <= new Date(rfq.bidCloseTime);
  const isDangerTime = differenceInSeconds(new Date(rfq.bidCloseTime), new Date()) < (rfq.auctionConfig.triggerWindow * 60);

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 animate-fade-in">

      {/* Left Column: Details & Form */}
      <div className="flex-1 space-y-8">
        {/* Header / Timer */}
        <div className="glass p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm1-13h-2v6l5.25 3.15.75-1.23-4-2.37z" /></svg>
          </div>

          <div className="flex justify-between items-start z-10 relative">
            <div>
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">{rfq.rfqName}</h1>
              <p className="text-slate-400 font-mono">ID: {rfq.rfqId}</p>
              {rfq.description && (
                <p className="text-slate-400 mt-2 mt-4 text-sm bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">{rfq.description}</p>
              )}
            </div>
            <div className={`text-right ${isDangerTime && isAuctionActive ? 'animate-pulse' : ''}`}>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">Time Remaining</div>
              <div className={`text-5xl font-black ${isAuctionActive ? (isDangerTime ? 'text-red-400' : 'text-emerald-400') : 'text-slate-500'}`}>
                {timeLeft}
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-slate-300">
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
              <span className="block text-slate-500">Initial Close Time</span>
              {format(new Date(rfq.bidCloseTime), 'MMM dd, HH:mm:ss')}
            </div>
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
              <span className="block text-slate-500">Forced Close Limit</span>
              {format(new Date(rfq.forcedCloseTime), 'MMM dd, HH:mm:ss')}
            </div>
          </div>
        </div>

        {/* Bid Form */}
        {isAuctionActive && (
          <div className="glass p-8 rounded-3xl border-t border-emerald-500/30 shadow-lg shadow-emerald-500/10">
            <h2 className="text-2xl font-bold mb-6 text-slate-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">⬇</span>
              Place New Bid
            </h2>
            <form onSubmit={handleBidSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Freight Charges</label>
                  <input type="number" value={freightCharges} onChange={e => setFreightCharges(e.target.value)} required className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white text-lg font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Origin Charges</label>
                  <input type="number" value={originCharges} onChange={e => setOriginCharges(e.target.value)} required className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white text-lg font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Destination Charges</label>
                  <input type="number" value={destinationCharges} onChange={e => setDestinationCharges(e.target.value)} required className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white text-lg font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Total</label>
                  <div className="w-full p-3 bg-slate-800/50 border border-slate-700 rounded-xl text-emerald-400 text-lg font-mono font-bold">
                    ${((Number(freightCharges) || 0) + (Number(originCharges) || 0) + (Number(destinationCharges) || 0)).toFixed(2)}
                  </div>
                </div>
              </div>
              <button type="submit" className="w-full py-4 mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-bold text-lg text-white hover:opacity-90 transition-all transform hover:scale-[1.01] shadow-lg shadow-emerald-500/20">
                Submit Bid
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Right Column: Leaderboard & Logs */}
      <div className="w-full lg:w-1/3 flex flex-col gap-8">

        {/* Leaderboard */}
        <div className="glass p-6 rounded-3xl flex-1 max-h-[60vh] overflow-hidden flex flex-col">
          <h2 className="text-xl font-bold mb-4 text-slate-100 border-b border-white/10 pb-4">Live Ranking</h2>
          <div className="overflow-y-auto pr-2 space-y-3 flex-1 custom-scrollbar">
            {bids.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No bids placed yet.</p>
            ) : (
              bids.map((bid, index) => (
                <div key={bid._id} className={`p-4 rounded-2xl flex justify-between items-center transition-all ${bid.rank === 1 ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30' : 'bg-slate-800/50 border border-slate-700/50'} animate-fade-in`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${bid.rank === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                      L{bid.rank}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">{bid.supplierName}</div>
                      <div className="text-xs text-slate-400">{format(new Date(bid.createdAt), 'HH:mm:ss')}</div>
                    </div>
                  </div>
                  <div className={`font-mono font-bold text-lg ${bid.rank === 1 ? 'text-emerald-400' : 'text-slate-300'}`}>
                    ${bid.totalPrice.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity Logs */}
        <div className="glass p-6 rounded-3xl flex-1 max-h-[40vh] overflow-hidden flex flex-col">
          <h2 className="text-lg font-bold mb-4 text-slate-100 border-b border-white/10 pb-4">Activity Logs</h2>
          <div className="overflow-y-auto pr-2 space-y-3 flex-1 text-sm custom-scrollbar">
            {logs.length === 0 ? (
              <p className="text-slate-500 text-center py-4">No activity yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log._id} className="flex gap-3 text-slate-300 animate-fade-in border-l-2 pl-3 py-1 border-slate-600">
                  <span className="text-slate-500 font-mono text-xs mt-0.5 whitespace-nowrap">{format(new Date(log.createdAt), 'HH:mm:ss')}</span>
                  <span className={`${log.type === 'EXTENSION' ? 'text-blue-400 font-semibold' : ''}`}>{log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AuctionDetail;
