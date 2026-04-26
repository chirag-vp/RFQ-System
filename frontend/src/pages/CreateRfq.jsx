import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const CreateRfq = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    rfqName: '',
    description: '',
    bidStartTime: '',
    bidCloseTime: '',
    forcedCloseTime: '',
    triggerWindow: 5,
    extensionDuration: 5,
    extensionTriggerType: 'ANY_BID'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        rfqName: formData.rfqName,
        description: formData.description,
        bidStartTime: new Date(formData.bidStartTime).toISOString(),
        bidCloseTime: new Date(formData.bidCloseTime).toISOString(),
        forcedCloseTime: new Date(formData.forcedCloseTime).toISOString(),
        auctionConfig: {
          triggerWindow: Number(formData.triggerWindow),
          extensionDuration: Number(formData.extensionDuration),
          extensionTriggerType: formData.extensionTriggerType
        }
      };
      const res = await api.post('/rfqs', payload);
      navigate(`/rfq/${res.data.rfqId}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create RFQ');
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto animate-fade-in">
      <div className="glass p-8 rounded-3xl shadow-2xl border-t border-white/20">
        <h1 className="text-3xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Create New RFQ</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300">RFQ Name</label>
            <input type="text" value={formData.rfqName} onChange={e => setFormData({ ...formData, rfqName: e.target.value })} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Description</label>
            <input type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300">Start Time</label>
              <input type="datetime-local" value={formData.bidStartTime} onChange={e => setFormData({ ...formData, bidStartTime: e.target.value })} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300">Initial Close Time</label>
              <input type="datetime-local" value={formData.bidCloseTime} onChange={e => setFormData({ ...formData, bidCloseTime: e.target.value })} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Forced Close Time (Max limit)</label>
              <input type="datetime-local" value={formData.forcedCloseTime} onChange={e => setFormData({ ...formData, forcedCloseTime: e.target.value })} required className="mt-1 w-full p-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
            </div>
          </div>

          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <h3 className="font-semibold text-emerald-400 mb-4">Auction Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300">Trigger Window (mins)</label>
                <input type="number" min="1" value={formData.triggerWindow} onChange={e => setFormData({ ...formData, triggerWindow: e.target.value })} required className="mt-1 w-full p-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300">Extension Duration (mins)</label>
                <input type="number" min="1" value={formData.extensionDuration} onChange={e => setFormData({ ...formData, extensionDuration: e.target.value })} required className="mt-1 w-full p-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300">Extension Trigger Type</label>
                <select value={formData.extensionTriggerType} onChange={e => setFormData({ ...formData, extensionTriggerType: e.target.value })} className="mt-1 w-full p-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white">
                  <option value="ANY_BID">Any Bid</option>
                  <option value="ANY_RANK_CHANGE">Any Rank Change</option>
                  <option value="L1_CHANGE">L1 Change Only</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg font-bold text-white hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/30">
            Create RFQ
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRfq;
