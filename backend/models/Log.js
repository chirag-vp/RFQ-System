import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  rfqId: { type: String, required: true, ref: 'Rfq' },
  type: { type: String, enum: ['BID', 'EXTENSION', 'RANK_CHANGE', 'STATUS_CHANGE'], required: true },
  message: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Log', logSchema);
