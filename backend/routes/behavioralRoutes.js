import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
const router = express.Router();
router.get('/health', (_,res) => res.json({ ok:true, route:'behavioral' }));
export default router;
