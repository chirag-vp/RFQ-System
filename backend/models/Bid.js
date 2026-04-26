import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema({
  rfqId: { type: String, required: true, ref: 'Rfq' },
  description: { type: String },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  supplierName: { type: String, required: true },
  carrierName: { type: String },
  freightCharges: { type: Number, required: true },
  originCharges: { type: Number, required: true },
  destinationCharges: { type: Number, required: true },
  transitTime: { type: String },
  quoteValidity: { type: String },
  totalPrice: { type: Number, required: true },
  rank: { type: Number }
}, { timestamps: true });

export default mongoose.model('Bid', bidSchema);
