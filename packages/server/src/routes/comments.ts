import { Router } from 'express';
import { db, Comment } from '../db/index.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all comments for a post
router.get('/', (req, res) => {
  try {
    const { post_id } = req.query;

    if (!post_id) {
      return res.status(400).json({ error: 'post_id is required' });
    }

    const comments = db.prepare(`
      SELECT
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(post_id);

    res.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Get a single comment by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const comment = db.prepare(`
      SELECT
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `).get(id);

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    res.json({ comment });
  } catch (error) {
    console.error('Get comment error:', error);
    res.status(500).json({ error: 'Failed to fetch comment' });
  }
});

// Create a new comment (requires authentication)
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { content, post_id, parent_id } = req.body;
    const userId = req.userId!;

    // Validate input
    if (!content || !post_id) {
      return res.status(400).json({ error: 'Content and post_id are required' });
    }

    // Check if post exists
    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(post_id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // If parent_id is provided, check if parent comment exists and belongs to the same post
    if (parent_id) {
      const parentComment = db.prepare('SELECT post_id FROM comments WHERE id = ?').get(parent_id) as Comment | undefined;
      if (!parentComment) {
        return res.status(404).json({ error: 'Parent comment not found' });
      }
      if (parentComment.post_id !== post_id) {
        return res.status(400).json({ error: 'Parent comment belongs to a different post' });
      }
    }

    // Insert comment
    const result = db.prepare('INSERT INTO comments (content, post_id, author_id, parent_id) VALUES (?, ?, ?, ?)').run(
      content,
      post_id,
      userId,
      parent_id || null
    );

    const commentId = result.lastInsertRowid as number;
    const comment = db.prepare(`
      SELECT
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `).get(commentId);

    res.status(201).json({
      message: 'Comment created successfully',
      comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// Update a comment (requires authentication and ownership)
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.userId!;

    // Check if comment exists and user is the author
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment | undefined;
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (comment.author_id !== userId) {
      return res.status(403).json({ error: 'You can only update comments you created' });
    }

    // Validate input
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    // Update comment
    db.prepare('UPDATE comments SET content = ? WHERE id = ?').run(content, id);

    const updatedComment = db.prepare(`
      SELECT
        c.*,
        u.username as author_username
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `).get(id);

    res.json({
      message: 'Comment updated successfully',
      comment: updatedComment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Failed to update comment' });
  }
});

// Delete a comment (requires authentication and ownership)
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    // Check if comment exists and user is the author
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment | undefined;
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (comment.author_id !== userId) {
      return res.status(403).json({ error: 'You can only delete comments you created' });
    }

    // Delete comment (will cascade to child comments)
    db.prepare('DELETE FROM comments WHERE id = ?').run(id);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

export default router;
