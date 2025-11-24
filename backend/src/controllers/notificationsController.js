import pool from '../config/database.js';
import { keysToCamelCase } from '../utils/helpers.js';

// Create notification helper function
export const createNotification = async (userId, type, title, message, details = {}) => {
  try {
    const { postId, postTitle, claimerId, claimerName, chatId, postRef } = details;
    
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, post_id, post_title, post_ref, claimer_id, claimer_name, chat_id, is_read)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, type, title, message, postId || null, postTitle || null, postRef || null, claimerId || null, claimerName || null, chatId || null, false]
    );
  } catch (error) {
    console.error('Create notification error:', error);
    throw error;
  }
};

// Get user notifications
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const [notifications] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    // Convert to camelCase
    const camelCaseNotifications = keysToCamelCase(notifications);

    // Debug log
    console.log('📧 Notifications (first item):', JSON.stringify(camelCaseNotifications[0], null, 2));

    res.json({ notifications: camelCaseNotifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify notification belongs to user
    const [notifications] = await pool.query(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (notifications.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ?',
      [id]
    );

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};
