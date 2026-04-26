import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  conductedRfqs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Rfq' }],
  wonBids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bid' }]
}, { timestamps: true });

export default mongoose.model('User', userSchema);
