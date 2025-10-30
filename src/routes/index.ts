import { Router } from 'express';
import auth from './auth';
import nft from './nft';

const router: Router = Router();
router.use('/auth', auth);
router.use('/nft', nft);

export default router;
