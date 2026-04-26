import Rfq from '../models/Rfq.js';
import Bid from '../models/Bid.js';
import { getIo } from '../sockets/socketManager.js';

export const checkAndCloseAuction = async (rfq) => {
  const now = new Date();
  if (rfq.status === 'ACTIVE' && (now > new Date(rfq.bidCloseTime) || now > new Date(rfq.forcedCloseTime))) {
    rfq.status = now > new Date(rfq.forcedCloseTime) ? 'FORCE_CLOSED' : 'CLOSED';
    
    const winningBid = await Bid.findOne({ rfqId: rfq.rfqId, rank: 1 });
    if (winningBid) {
      rfq.winningBid = winningBid._id;
      const { default: User } = await import('../models/User.js');
      await User.findByIdAndUpdate(winningBid.supplierId, { $push: { wonBids: winningBid._id } });
    }
    
    // We must use Mongoose save, so make sure rfq is a Mongoose document, not lean
    if (typeof rfq.save === 'function') {
      await rfq.save();
    } else {
      await Rfq.findByIdAndUpdate(rfq._id, { 
        status: rfq.status, 
        winningBid: rfq.winningBid 
      });
    }

    try {
      getIo().to(`rfq_${rfq.rfqId}`).emit('auctionClosed', rfq);
    } catch (e) {
      // socket might not be initialized during some tests, ignore
    }
    
    return true; // Indicates it was closed just now
  }
  return false;
};
