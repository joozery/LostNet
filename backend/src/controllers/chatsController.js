import pool from '../config/database.js';
import { createNotification } from './notificationsController.js';
import { keysToCamelCase } from '../utils/helpers.js';

// Get or create chat room (1-to-1 per post)
export const getOrCreateChat = async (req, res) => {
  try {
    const user1 = req.user.id;
    const { peerId, postId, postTitle, postRef } = req.body;
    const user2 = peerId;

    if (!user1 || !user2 || !postId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (user1 === user2) {
      return res.status(400).json({ error: 'Cannot chat with yourself' });
    }

    // Sort user IDs for consistent chat_id
    const [p1, p2] = [user1, user2].sort((a, b) => a - b);
    const chatId = `${p1}_${p2}_${postId}`;

    // Check if chat exists
    const [existingChats] = await pool.query(
      'SELECT id, chat_id FROM chats WHERE participant1_id = ? AND participant2_id = ? AND post_id = ?',
      [p1, p2, postId]
    );

    if (existingChats.length > 0) {
      return res.json({ chatId: existingChats[0].chat_id });
    }

    // Create new chat
    await pool.query(
      `INSERT INTO chats (chat_id, participant1_id, participant2_id, post_id, post_title, post_ref) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [chatId, p1, p2, postId, postTitle, postRef]
    );

    res.json({ chatId });
  } catch (error) {
    console.error('Get or create chat error:', error);
    res.status(500).json({ error: 'Failed to get or create chat' });
  }
};

// Get chat list
export const getChatList = async (req, res) => {
  try {
    const userId = req.user.id;

    const [chats] = await pool.query(
      `SELECT 
        c.*,
        CASE 
          WHEN c.participant1_id = ? THEN u2.name 
          ELSE u1.name 
        END as peer_name,
        CASE 
          WHEN c.participant1_id = ? THEN u2.email 
          ELSE u1.email 
        END as peer_email,
        p.title as post_title,
        p.ref as post_ref,
        p.type as post_type
       FROM chats c
       LEFT JOIN users u1 ON c.participant1_id = u1.id
       LEFT JOIN users u2 ON c.participant2_id = u2.id
       LEFT JOIN posts p ON c.post_id = p.id
       WHERE c.participant1_id = ? OR c.participant2_id = ?
       ORDER BY c.updated_at DESC`,
      [userId, userId, userId, userId]
    );

    // Convert to camelCase
    const camelCaseChats = keysToCamelCase(chats);

    res.json({ chats: camelCaseChats });
  } catch (error) {
    console.error('Get chat list error:', error);
    res.status(500).json({ error: 'Failed to get chat list' });
  }
};

// Get chat messages
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    // Get chat info
    const [chats] = await pool.query(
      `SELECT c.*, p.title as post_title, p.ref as post_ref, p.type as post_type
       FROM chats c
       LEFT JOIN posts p ON c.post_id = p.id
       WHERE c.chat_id = ?`,
      [chatId]
    );

    if (chats.length === 0) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const chat = chats[0];

    // Check if user is participant
    if (chat.participant1_id !== userId && chat.participant2_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Get messages
    const [messages] = await pool.query(
      `SELECT m.*, u.name as sender_name, u.email as sender_email
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.chat_id = ?
       ORDER BY m.created_at ASC`,
      [chat.id]
    );

    // Convert to camelCase
    const camelCaseMessages = keysToCamelCase(messages);

    // Debug log
    console.log('💬 Messages (first item):', JSON.stringify(camelCaseMessages[0], null, 2));
    console.log('💬 Total messages:', camelCaseMessages.length);

    res.json({
      chat: {
        id: chat.chat_id,
        postTitle: chat.post_title,
        postRef: chat.post_ref,
        postType: chat.post_type,
        postId: chat.post_id,
      },
      messages: camelCaseMessages,
    });
  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// Send message
export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get chat
    const [chats] = await pool.query(
      'SELECT * FROM chats WHERE chat_id = ?',
      [chatId]
    );

    if (chats.length === 0) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const chat = chats[0];

    // Check if user is participant
    if (chat.participant1_id !== userId && chat.participant2_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Insert message
    await pool.query(
      'INSERT INTO messages (chat_id, sender_id, message) VALUES (?, ?, ?)',
      [chat.id, userId, message.trim()]
    );

    // Update chat last_message
    await pool.query(
      'UPDATE chats SET last_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [message.trim(), chat.id]
    );

    // Send notification to the receiver (the other person in chat)
    const receiverId = chat.participant1_id === userId ? chat.participant2_id : chat.participant1_id;
    
    // Get sender name
    const [senders] = await pool.query('SELECT name, email FROM users WHERE id = ?', [userId]);
    const senderName = senders[0]?.name || senders[0]?.email || 'Someone';
    
    // Create notification for receiver
    await createNotification(
      receiverId,
      'message',
      'ข้อความใหม่',
      `${senderName} ส่งข้อความถึงคุณ: "${message.trim().substring(0, 50)}${message.trim().length > 50 ? '...' : ''}"`,
      {
        chatId: chat.chat_id,
        postId: chat.post_id,
        postTitle: chat.post_title,
        postRef: chat.post_ref,
      }
    );

    res.json({ message: 'Message sent successfully' });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};
