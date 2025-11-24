import pool from '../config/database.js';
import { keysToCamelCase } from '../utils/helpers.js';
import { createNotification } from './notificationsController.js';

// Create or get existing claim for a chat
export const createClaim = async (req, res) => {
  try {
    const { chatId, postId, contact } = req.body;
    const userId = req.user.id;

    console.log('🔍 Create claim request:', { chatId, postId, userId });

    if (!chatId || !postId) {
      console.error('❌ Missing chatId or postId');
      return res.status(400).json({ error: 'chatId and postId are required' });
    }

    console.log('📝 Step 1: Fetching chat...');
    // Get chat details (chatId can be either ID or chat_id string)
    const [chats] = await pool.query(
      'SELECT * FROM chats WHERE chat_id = ? OR id = ?',
      [chatId, chatId]
    );

    if (chats.length === 0) {
      console.error('❌ Chat not found');
      return res.status(404).json({ error: 'Chat not found' });
    }

    const chat = chats[0];
    console.log('✅ Chat found:', chat.id, chat.chat_id);

    console.log('📝 Step 2: Fetching post...');
    // Get post details
    const [posts] = await pool.query(
      'SELECT * FROM posts WHERE id = ?',
      [postId]
    );

    if (posts.length === 0) {
      console.error('❌ Post not found');
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = posts[0];
    console.log('✅ Post found:', post.id, post.title);
    
    const ownerId = post.user_id;
    const claimerId = ownerId === userId ? (chat.participant1_id === userId ? chat.participant2_id : chat.participant1_id) : userId;
    console.log('👥 Users:', { ownerId, claimerId, currentUserId: userId });

    // Check if claim already exists for this chat (use internal chat.id)
    const [existingClaims] = await pool.query(
      'SELECT * FROM claims WHERE chat_id = ? AND post_id = ?',
      [chat.id, postId]
    );

    if (existingClaims.length > 0) {
      return res.json({ claim: keysToCamelCase(existingClaims[0]) });
    }

    // Create new claim (use internal chat.id)
    const [result] = await pool.query(
      `INSERT INTO claims (post_id, chat_id, owner_id, claimer_id, contact, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [postId, chat.id, ownerId, claimerId, contact || null]
    );

    const [newClaim] = await pool.query(
      'SELECT * FROM claims WHERE id = ?',
      [result.insertId]
    );

    // Notify the other person
    const receiverId = userId === ownerId ? claimerId : ownerId;
    const [senders] = await pool.query('SELECT name, email FROM users WHERE id = ?', [userId]);
    const senderName = senders[0]?.name || senders[0]?.email || 'Someone';

    await createNotification(
      receiverId,
      'claim',
      'มีคนต้องการยืนยันการคืนของ',
      `${senderName} ต้องการยืนยันว่าพบของของคุณแล้ว กรุณายืนยันในแชท`,
      {
        chatId: chat.chat_id,
        postId: postId,
        postTitle: post.title,
        postRef: post.ref,
        claimerId: userId,
        claimerName: senderName,
      }
    );

    console.log('🎉 Claim created successfully!');
    res.json({ claim: keysToCamelCase(newClaim[0]) });
  } catch (error) {
    console.error('❌ Create claim error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Failed to create claim: ' + error.message });
  }
};

// Confirm claim (owner or claimer)
export const confirmClaim = async (req, res) => {
  try {
    const { claimId } = req.params;
    const userId = req.user.id;

    // Get claim
    const [claims] = await pool.query(
      'SELECT * FROM claims WHERE id = ?',
      [claimId]
    );

    if (claims.length === 0) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    const claim = claims[0];

    // Determine if user is owner or claimer
    let updateField;
    if (userId === claim.owner_id) {
      updateField = 'owner_confirmed';
    } else if (userId === claim.claimer_id) {
      updateField = 'claimer_confirmed';
    } else {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Update confirmation
    await pool.query(
      `UPDATE claims SET ${updateField} = TRUE WHERE id = ?`,
      [claimId]
    );

    // Check if both confirmed
    const [updatedClaims] = await pool.query(
      'SELECT * FROM claims WHERE id = ?',
      [claimId]
    );

    const updatedClaim = updatedClaims[0];

    if (updatedClaim.owner_confirmed && updatedClaim.claimer_confirmed) {
      // Both confirmed! Close the post
      await pool.query(
        `UPDATE claims SET status = 'confirmed' WHERE id = ?`,
        [claimId]
      );

      await pool.query(
        `UPDATE posts SET status = 'closed' WHERE id = ?`,
        [claim.post_id]
      );

      // Notify both users
      const [posts] = await pool.query('SELECT * FROM posts WHERE id = ?', [claim.post_id]);
      const post = posts[0];

      await createNotification(
        claim.owner_id,
        'claim',
        'การคืนของเสร็จสิ้น',
        `ยินดีด้วย! การคืน "${post.title}" เสร็จสมบูรณ์`,
        { postId: claim.post_id, postTitle: post.title, postRef: post.ref }
      );

      await createNotification(
        claim.claimer_id,
        'claim',
        'การคืนของเสร็จสิ้น',
        `ยินดีด้วย! การคืน "${post.title}" เสร็จสมบูรณ์`,
        { postId: claim.post_id, postTitle: post.title, postRef: post.ref }
      );

      return res.json({ 
        message: 'Both parties confirmed! Post closed.',
        claim: keysToCamelCase(updatedClaim),
        status: 'confirmed'
      });
    }

    // Only one side confirmed, notify the other
    const otherUserId = userId === claim.owner_id ? claim.claimer_id : claim.owner_id;
    const [senders] = await pool.query('SELECT name, email FROM users WHERE id = ?', [userId]);
    const senderName = senders[0]?.name || senders[0]?.email || 'Someone';

    await createNotification(
      otherUserId,
      'claim',
      'รอการยืนยันจากคุณ',
      `${senderName} ได้ยืนยันการคืนของแล้ว กรุณายืนยันเพื่อปิดโพสต์`,
      {
        chatId: updatedClaim.chat_id,
        postId: claim.post_id,
      }
    );

    res.json({ 
      message: 'Confirmed. Waiting for the other party.',
      claim: keysToCamelCase(updatedClaim),
      status: 'waiting'
    });
  } catch (error) {
    console.error('Confirm claim error:', error);
    res.status(500).json({ error: 'Failed to confirm claim' });
  }
};

// Get claim by chat
export const getClaimByChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    console.log('🔍 Get claim by chatId:', chatId);

    // Get chat first to find internal id
    const [chats] = await pool.query(
      'SELECT * FROM chats WHERE chat_id = ? OR id = ?',
      [chatId, chatId]
    );

    if (chats.length === 0) {
      return res.json({ claim: null });
    }

    const chat = chats[0];

    const [claims] = await pool.query(
      `SELECT c.*, p.title as post_title, p.ref as post_ref
       FROM claims c
       LEFT JOIN posts p ON c.post_id = p.id
       WHERE c.chat_id = ?`,
      [chat.id]
    );

    if (claims.length === 0) {
      return res.json({ claim: null });
    }

    res.json({ claim: keysToCamelCase(claims[0]) });
  } catch (error) {
    console.error('Get claim error:', error);
    res.status(500).json({ error: 'Failed to get claim' });
  }
};

