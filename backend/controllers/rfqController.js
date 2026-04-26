import Rfq from '../models/Rfq.js';
import Bid from '../models/Bid.js';
import { v4 as uuidv4 } from 'uuid';
import { checkAndCloseAuction } from '../utils/auctionCloser.js';

export const createRfq = async (req, res) => {
  try {
    const { rfqName, description, bidStartTime, bidCloseTime, forcedCloseTime, auctionConfig } = req.body;

    // Optional basic validation
    if (new Date(bidCloseTime) >= new Date(forcedCloseTime)) {
      return res.status(400).json({ message: 'forcedCloseTime must be after bidCloseTime' });
    }

    const rfqId = `RFQ-${uuidv4().substring(0, 8).toUpperCase()}`;

    const rfq = new Rfq({
      rfqId,
      rfqName,
      description,
      bidStartTime,
      bidCloseTime,
      forcedCloseTime,
      auctionConfig,
      status: 'ACTIVE',
      createdBy: req.user.id
    });

    await rfq.save();

    // Add to User's conductedRfqs
    const { default: User } = await import('../models/User.js');
    await User.findByIdAndUpdate(req.user.id, { $push: { conductedRfqs: rfq._id } });

    res.status(201).json(rfq);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRfqs = async (req, res) => {
  try {
    const rfqs = await Rfq.find().sort({ createdAt: -1 });
    res.json(rfqs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRfqById = async (req, res) => {
  try {
    const { id } = req.params;
    const rfq = await Rfq.findOne({ rfqId: id });
    if (!rfq) return res.status(404).json({ message: 'RFQ not found' });

    res.json(rfq);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/rfqs/my (Specific to logged in user)
export const getMyRfqs = async (req, res) => {
  try {
    const activeRfqs = await Rfq.find({ status: 'ACTIVE' });
    for (const rfq of activeRfqs) {
      await checkAndCloseAuction(rfq);
    }

    const rfqs = await Rfq.find({ createdBy: req.user.id })
      .populate('winningBid')
      .sort({ createdAt: -1 })
      .lean();

    res.json(rfqs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
