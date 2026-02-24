import express from 'express';
import multer from 'multer';
import { protect } from '../middleware/authMiddleware.js';
const router = express.Router();
const upload = multer({ dest: 'uploads/' });
router.post('/analyze', protect, upload.single('audio'), async (req, res) => {
  res.json({ emotion:'calm', confidence:0.75, stress:0.3, duration:req.body.duration||10 });
});
router.get('/history', protect, async (req, res) => res.json([]));
export default router;
