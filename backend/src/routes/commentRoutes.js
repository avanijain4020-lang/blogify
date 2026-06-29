import express from 'express';
import {
  addComment,
  getCommentsByBlogId,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, addComment);
router.get('/:blogId', getCommentsByBlogId);
router.delete('/:id', protect, deleteComment);

export default router;
