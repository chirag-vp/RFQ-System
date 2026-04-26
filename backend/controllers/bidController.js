import Bid from '../models/Bid.js';
import Rfq from '../models/Rfq.js';
import Log from '../models/Log.js';
import { getIo } from '../sockets/socketManager.js';
import { checkAndCloseAuction } from '../utils/auctionCloser.js';

const calculateRanks = async (rfqId) => {
  const bids = await Bid.find({ rfqId }).sort({ totalPrice: 1, createdAt: 1 });
  let prevRank = 0;
  let prevPrice = -1;

  for (let i = 0; i < bids.length; i++) {
    if (bids[i].totalPrice > prevPrice) {
      prevRank = i + 1;
      prevPrice = bids[i].totalPrice;
    }
    bids[i].rank = prevRank;
    await bids[i].save();
  }
  return bids;
};

export const placeBid = async (req, res) => {
  try {
    const { rfqId, carrierName, freightCharges, originCharges, destinationCharges, transitTime, quoteValidity } = req.body;
    const supplierId = req.user.id;
    const supplierName = req.user.name;

    const rfq = await Rfq.findOne({ rfqId });
    if (!rfq) return res.status(404).json({ message: 'RFQ not found' });

    const now = new Date();
    
    if (now < new Date(rfq.bidStartTime)) {
      return res.status(400).json({ message: 'Auction has not started yet' });
    }

    if (now > new Date(rfq.bidCloseTime)) {
      if (rfq.status !== 'CLOSED' && rfq.status !== 'FORCE_CLOSED') {
        rfq.status = 'CLOSED';
        const winningBid = await Bid.findOne({ rfqId, rank: 1 });
        if (winningBid) {
          rfq.winningBid = winningBid._id;
          const { default: User } = await import('../models/User.js');
          await User.findByIdAndUpdate(winningBid.supplierId, { $push: { wonBids: winningBid._id } });
        }
        await rfq.save();
        getIo().to(`rfq_${rfqId}`).emit('auctionClosed', rfq);
      }
      return res.status(400).json({ message: 'Auction is closed' });
    }

    if (now > new Date(rfq.forcedCloseTime)) {
        if (rfq.status !== 'FORCE_CLOSED') {
          rfq.status = 'FORCE_CLOSED';
          const winningBid = await Bid.findOne({ rfqId, rank: 1 });
          if (winningBid) {
            rfq.winningBid = winningBid._id;
            const { default: User } = await import('../models/User.js');
            await User.findByIdAndUpdate(winningBid.supplierId, { $push: { wonBids: winningBid._id } });
          }
          await rfq.save();
          getIo().to(`rfq_${rfqId}`).emit('auctionClosed', rfq);
        }
        return res.status(400).json({ message: 'Auction is forcefully closed' });
    }

    const totalPrice = Number(freightCharges) + Number(originCharges) + Number(destinationCharges);

    // Optional rule: Check if supplier has previous bid and new bid is lower
    const previousBid = await Bid.findOne({ rfqId, supplierId }).sort({ createdAt: -1 });
    if (previousBid && totalPrice >= previousBid.totalPrice) {
      return res.status(400).json({ message: 'New bid must be lower than your previous bid' });
    }

    // Get old lowest bid
    const oldLowestBid = await Bid.findOne({ rfqId }).sort({ totalPrice: 1, createdAt: 1 });

    const newBid = new Bid({
      rfqId, supplierId, supplierName, carrierName, freightCharges, originCharges, destinationCharges, transitTime, quoteValidity, totalPrice
    });
    
    await newBid.save();

    // Log bid placement
    await Log.create({ rfqId, type: 'BID', message: `${supplierName} placed a bid of ${totalPrice}` });

    // Calculate new ranks
    const allBids = await calculateRanks(rfqId);
    
    // Determine extension trigger
    let isExtensionTriggered = false;
    let extensionReason = '';
    
    const minutesToClose = (new Date(rfq.bidCloseTime) - now) / 60000;
    
    if (minutesToClose <= rfq.auctionConfig.triggerWindow) {
      if (rfq.auctionConfig.extensionTriggerType === 'ANY_BID') {
        isExtensionTriggered = true;
        extensionReason = 'New bid placed within trigger window';
      } else if (rfq.auctionConfig.extensionTriggerType === 'ANY_RANK_CHANGE') {
        // Did the rank of the current user change?
        if (previousBid && previousBid.rank !== newBid.rank) {
            isExtensionTriggered = true;
            extensionReason = 'Rank changed within trigger window';
        } else if (!previousBid) {
            isExtensionTriggered = true;
            extensionReason = 'First bid placed within trigger window (Rank changed)';
        }
      } else if (rfq.auctionConfig.extensionTriggerType === 'L1_CHANGE') {
        const newLowestBid = allBids[0];
        if (!oldLowestBid || oldLowestBid._id.toString() !== newLowestBid._id.toString()) {
          isExtensionTriggered = true;
          extensionReason = 'L1 bidder changed within trigger window';
        }
      }
    }

    // Process extension
    let isExtended = false;
    if (isExtensionTriggered) {
      const currentCloseTime = new Date(rfq.bidCloseTime);
      let newCloseTime = new Date(currentCloseTime.getTime() + rfq.auctionConfig.extensionDuration * 60000);
      
      const forcedClose = new Date(rfq.forcedCloseTime);
      if (newCloseTime > forcedClose) {
        newCloseTime = forcedClose;
      }
      
      if (newCloseTime.getTime() > currentCloseTime.getTime()) {
          rfq.bidCloseTime = newCloseTime;
          await rfq.save();
          isExtended = true;
          
          await Log.create({ rfqId, type: 'EXTENSION', message: `Auction extended by ${rfq.auctionConfig.extensionDuration} mins. Reason: ${extensionReason}` });
      }
    }

    // Broadcast updates via Socket.IO
    const io = getIo();
    io.to(`rfq_${rfqId}`).emit('bidPlaced', newBid);
    io.to(`rfq_${rfqId}`).emit('rankingUpdated', allBids);
    
    if (isExtended) {
      io.to(`rfq_${rfqId}`).emit('auctionExtended', { newCloseTime: rfq.bidCloseTime, reason: extensionReason });
    }

    const recentLogs = await Log.find({ rfqId }).sort({ createdAt: -1 }).limit(10);
    io.to(`rfq_${rfqId}`).emit('logsUpdated', recentLogs);

    res.status(201).json({ message: 'Bid placed successfully', bid: newBid, rfq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBidsByRfqId = async (req, res) => {
  try {
    const { rfqId } = req.params;
    const bids = await Bid.find({ rfqId }).sort({ totalPrice: 1, createdAt: 1 });
    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLogsByRfqId = async (req, res) => {
  try {
    const { rfqId } = req.params;
    const logs = await Log.find({ rfqId }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bids/won (Specific to logged in user)
export const getMyWonBids = async (req, res) => {
  try {
    const activeRfqs = await Rfq.find({ status: 'ACTIVE' });
    for (const rfq of activeRfqs) {
      await checkAndCloseAuction(rfq);
    }

    const bids = await Bid.find({ supplierId: req.user.id, rank: 1 }).sort({ createdAt: -1 }).lean();
    
    const wonBids = [];
    for (let bid of bids) {
      const rfq = await Rfq.findOne({ rfqId: bid.rfqId });
      if (rfq && (rfq.status === 'CLOSED' || rfq.status === 'FORCE_CLOSED')) {
        bid.rfqDetails = rfq;
        wonBids.push(bid);
      }
    }
    
    res.json(wonBids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
