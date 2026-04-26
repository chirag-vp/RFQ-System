import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import Bid from './models/Bid.js';
import Rfq from './models/Rfq.js';

async function test() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rfq_system');
  
  const rfqs = await Rfq.find({});
  console.log('RFQs:', rfqs.length);
  
  if (rfqs.length > 0) {
    const rfqId = rfqs[0].rfqId;
    console.log('Testing with RFQ ID:', rfqId);
    
    const bids = await Bid.find({ rfqId });
    console.log('Bids found for RFQ:', bids.length);
    if (bids.length > 0) {
        console.log('First bid:', bids[0]);
    }
  }
  
  process.exit();
}

test();
