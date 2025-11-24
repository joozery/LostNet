import express from 'express';
import { 
  getOrCreateChat, 
  getChatList, 
  getChatMessages, 
  sendMessage 
} from '../controllers/chatsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/create', authMiddleware, getOrCreateChat);
router.get('/', authMiddleware, getChatList);
router.get('/:chatId/messages', authMiddleware, getChatMessages);
router.post('/:chatId/messages', authMiddleware, sendMessage);

export default router;

