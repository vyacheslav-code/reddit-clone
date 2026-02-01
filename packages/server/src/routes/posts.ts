import { Router } from 'express';
import { db, Post } from '../db/index.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all posts (optionally filtered by topic)
router.get('/', (req, res) => {
  try {
    const { topic_id } = req.query;

    let query = `
      SELECT
        p.*,
        u.username as author_username,
        t.name as topic_name,
        COUNT(DISTINCT c.id) as comment_count
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN topics t ON p.topic_id = t.id
      LEFT JOIN comments c ON p.id = c.post_id
    `;

    const params: any[] = [];
    if (topic_id) {
      query += ' WHERE p.topic_id = ?';
      params.push(topic_id);
    }

    query += ' GROUP BY p.id ORDER BY p.created_at DESC';

    const posts = db.prepare(query).all(...params);

    res.json({ posts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get a single post by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const post = db.prepare(`
      SELECT
        p.*,
        u.username as author_username,
        t.name as topic_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN topics t ON p.topic_id = t.id
      WHERE p.id = ?
    `).get(id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create a new post (requires authentication)
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { title, content, topic_id } = req.body;
    const userId = req.userId!;

    // Validate input
    if (!title || !content || !topic_id) {
      return res.status(400).json({ error: 'Title, content, and topic_id are required' });
    }

    // Check if topic exists
    const topic = db.prepare('SELECT id FROM topics WHERE id = ?').get(topic_id);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }

    // Insert post
    const result = db.prepare('INSERT INTO posts (title, content, topic_id, author_id) VALUES (?, ?, ?, ?)').run(
      title,
      content,
      topic_id,
      userId
    );

    const postId = result.lastInsertRowid as number;
    const post = db.prepare(`
      SELECT
        p.*,
        u.username as author_username,
        t.name as topic_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN topics t ON p.topic_id = t.id
      WHERE p.id = ?
    `).get(postId);

    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Update a post (requires authentication and ownership)
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.userId!;

    // Check if post exists and user is the author
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.author_id !== userId) {
      return res.status(403).json({ error: 'You can only update posts you created' });
    }

    // Validate input
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Update post
    db.prepare('UPDATE posts SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
      title,
      content,
      id
    );

    const updatedPost = db.prepare(`
      SELECT
        p.*,
        u.username as author_username,
        t.name as topic_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN topics t ON p.topic_id = t.id
      WHERE p.id = ?
    `).get(id);

    res.json({
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// Delete a post (requires authentication and ownership)
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    // Check if post exists and user is the author
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.author_id !== userId) {
      return res.status(403).json({ error: 'You can only delete posts you created' });
    }

    // Delete post (will cascade to comments)
    db.prepare('DELETE FROM posts WHERE id = ?').run(id);

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;
