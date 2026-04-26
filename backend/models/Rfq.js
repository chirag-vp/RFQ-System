import mongoose from 'mongoose';

const rfqSchema = new mongoose.Schema({
  rfqId: { type: String, required: true, unique: true },
  rfqName: { type: String, required: true },
  description: { type: String },
  bidStartTime: { type: Date, required: true },
  bidCloseTime: { type: Date, required: true },
  forcedCloseTime: { type: Date, required: true },
  auctionConfig: {
    triggerWindow: { type: Number, required: true }, // in minutes
    extensionDuration: { type: Number, required: true }, // in minutes
    extensionTriggerType: { 
      type: String, 
      enum: ['ANY_BID', 'ANY_RANK_CHANGE', 'L1_CHANGE'], 
      required: true 
    }
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACTIVE', 'CLOSED', 'FORCE_CLOSED'],
    default: 'PENDING'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  winningBid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid' }
}, { timestamps: true });

export default mongoose.model('Rfq', rfqSchema);
