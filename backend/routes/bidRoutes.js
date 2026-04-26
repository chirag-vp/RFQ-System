import express from 'express';
const router = express.Router();
import { placeBid, getBidsByRfqId, getLogsByRfqId, getMyWonBids } from '../controllers/bidController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/', protect, placeBid);
router.get('/won', protect, getMyWonBids);
router.get('/:rfqId', protect, getBidsByRfqId);
router.get('/:rfqId/logs', protect, getLogsByRfqId);

export default router;
