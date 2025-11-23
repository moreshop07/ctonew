import { Router } from 'express';
import { aiController } from '../controllers/ai-controller';

const router = Router();

router.post('/generate', aiController.generate);
router.post('/process', aiController.process);

export default router;
