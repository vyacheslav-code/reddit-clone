import { Router } from 'express';
import { db, Topic } from '../db/index.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all topics
router.get('/', (req, res) => {
  try {
    const topics = db.prepare(`
      SELECT
        t.*,
        u.username as creator_username,
        COUNT(DISTINCT p.id) as post_count
      FROM topics t
      LEFT JOIN users u ON t.created_by = u.id
      LEFT JOIN posts p ON t.id = p.topic_id
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `).all();

    res.json({ topics });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ error: 'Failed to fetch topics' });
  }
});

// Get a single topic by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const topic = db.prepare(`
      SELECT
        t.*,
        u.username as creator_username
      FROM topics t
      LEFT JOIN users u ON t.created_by = u.id
      WHERE t.id = ?
    `).get(id);

    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }

    res.json({ topic });
  } catch (error) {
    console.error('Get topic error:', error);
    res.status(500).json({ error: 'Failed to fetch topic' });
  }
});

// Create a new topic (requires authentication)
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.userId!;

    // Validate input
    if (!name) {
      return res.status(400).json({ error: 'Topic name is required' });
    }

    // Check if topic already exists
    const existing = db.prepare('SELECT id FROM topics WHERE name = ?').get(name);
    if (existing) {
      return res.status(409).json({ error: 'Topic already exists' });
    }

    // Insert topic
    const result = db.prepare('INSERT INTO topics (name, description, created_by) VALUES (?, ?, ?)').run(
      name,
      description || '',
      userId
    );

    const topicId = result.lastInsertRowid as number;
    const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topicId);

    res.status(201).json({
      message: 'Topic created successfully',
      topic
    });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({ error: 'Failed to create topic' });
  }
});

// Update a topic (requires authentication and ownership)
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const userId = req.userId!;

    // Check if topic exists and user is the creator
    const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(id) as Topic | undefined;
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }

    if (topic.created_by !== userId) {
      return res.status(403).json({ error: 'You can only update topics you created' });
    }

    // Validate input
    if (!name) {
      return res.status(400).json({ error: 'Topic name is required' });
    }

    // Update topic
    db.prepare('UPDATE topics SET name = ?, description = ? WHERE id = ?').run(name, description || '', id);

    const updatedTopic = db.prepare('SELECT * FROM topics WHERE id = ?').get(id);

    res.json({
      message: 'Topic updated successfully',
      topic: updatedTopic
    });
  } catch (error) {
    console.error('Update topic error:', error);
    res.status(500).json({ error: 'Failed to update topic' });
  }
});

// Delete a topic (requires authentication and ownership)
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    // Check if topic exists and user is the creator
    const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(id) as Topic | undefined;
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }

    if (topic.created_by !== userId) {
      return res.status(403).json({ error: 'You can only delete topics you created' });
    }

    // Delete topic (will cascade to posts and comments)
    db.prepare('DELETE FROM topics WHERE id = ?').run(id);

    res.json({ message: 'Topic deleted successfully' });
  } catch (error) {
    console.error('Delete topic error:', error);
    res.status(500).json({ error: 'Failed to delete topic' });
  }
});

export default router;
