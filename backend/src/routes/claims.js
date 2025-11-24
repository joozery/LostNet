import express from 'express';
import { createClaim, confirmClaim, getClaimByChat } from '../controllers/claimsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authMiddleware, createClaim);
router.put('/:claimId/confirm', authMiddleware, confirmClaim);
router.get('/chat/:chatId', authMiddleware, getClaimByChat);

export default router;

