import pool from '../config/database.js';
import crypto from 'crypto';
import { keysToCamelCase } from '../utils/helpers.js';

// Generate unique reference
const generateRef = () => {
  return `LNF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

// Get all posts
export const getPosts = async (req, res) => {
  try {
    const { 
      type, 
      category, 
      status, 
      location, 
      search,
      userId 
    } = req.query;

    let query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (type && type !== 'All') {
      query += ' AND p.type = ?';
      params.push(type);
    }

    if (category && category !== 'All') {
      query += ' AND p.category = ?';
      params.push(category);
    }

    if (status && status !== 'Any') {
      query += ' AND p.status = ?';
      params.push(status);
    }

    if (location && location !== 'Anywhere') {
      query += ' AND p.location = ?';
      params.push(location);
    }

    if (userId) {
      query += ' AND p.user_id = ?';
      params.push(userId);
    }

    if (search) {
      query += ' AND (p.title LIKE ? OR p.description LIKE ? OR p.ref LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    query += ' ORDER BY p.created_at DESC';

    const [posts] = await pool.query(query, params);
    
    // Convert keys to camelCase
    const camelCasePosts = keysToCamelCase(posts);
    
    // Convert image URLs to full URLs (only if relative path)
    const postsWithFullUrls = camelCasePosts.map(post => {
      if (!post.imageUrl) return { ...post, imageUrl: null };
      
      // If already a full URL (starts with http:// or https://), keep it as is
      if (post.imageUrl.startsWith('http://') || post.imageUrl.startsWith('https://')) {
        return { ...post, imageUrl: post.imageUrl };
      }
      
      // Otherwise, prepend the base URL
      return { ...post, imageUrl: `http://localhost:3001${post.imageUrl}` };
    });
    
    res.json({ posts: postsWithFullUrls });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to get posts' });
  }
};

// Get single post
export const getPost = async (req, res) => {
  try {
    const { id } = req.params;

    const [posts] = await pool.query(
      `SELECT p.*, u.name as owner_name, u.email as owner_email
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.id = ?`,
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Convert keys to camelCase
    const camelCasePost = keysToCamelCase(posts[0]);

    res.json({ post: camelCasePost });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to get post' });
  }
};

// Create post
export const createPost = async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      category,
      location,
      contact,
      imageUrl,
      verifyQuestion,
      verifyAnswerHash
    } = req.body;

    const userId = req.user.id;

    // Validate required fields
    if (!type || !title || !category || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const ref = generateRef();

    const [result] = await pool.query(
      `INSERT INTO posts (
        ref, user_id, type, title, description, category, 
        location, contact, image_url, verify_question, verify_answer_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ref, userId, type, title, description || null, category,
        location, contact || null, imageUrl || null,
        verifyQuestion || null, verifyAnswerHash || null
      ]
    );

    const [posts] = await pool.query(
      'SELECT * FROM posts WHERE id = ?',
      [result.insertId]
    );

    // Convert keys to camelCase
    const camelCasePost = keysToCamelCase(posts[0]);

    res.status(201).json({
      message: 'Post created successfully',
      post: camelCasePost
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
};

// Update post
export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, description, category, location, contact, status, imageUrl } = req.body;

    // Check if post exists and belongs to user
    const [posts] = await pool.query(
      'SELECT * FROM posts WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }

    await pool.query(
      `UPDATE posts SET 
        title = ?, description = ?, category = ?, 
        location = ?, contact = ?, status = ?, image_url = ?
       WHERE id = ?`,
      [title, description, category, location, contact, status, imageUrl, id]
    );

    const [updatedPosts] = await pool.query(
      'SELECT * FROM posts WHERE id = ?',
      [id]
    );

    // Convert keys to camelCase
    const camelCasePost = keysToCamelCase(updatedPosts[0]);

    res.json({
      message: 'Post updated successfully',
      post: camelCasePost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
};

// Delete post
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if post exists and belongs to user
    const [posts] = await pool.query(
      'SELECT * FROM posts WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }

    await pool.query('DELETE FROM posts WHERE id = ?', [id]);

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

