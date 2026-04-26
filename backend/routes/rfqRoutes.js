import express from 'express';
const router = express.Router();
import { createRfq, getRfqs, getRfqById, getMyRfqs } from '../controllers/rfqController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/', protect, createRfq);
router.get('/', protect, getRfqs);
router.get('/my', protect, getMyRfqs);
router.get('/:id', protect, getRfqById);

export default router;
