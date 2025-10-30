import { Router } from 'express';
import { check } from 'express-validator';
import auth from '../middleware/auth';
import { getCollections, getNFTs, getMyNFTs, getExplore, setShowNFT } from '../controllers/nft';

const router: Router = Router();

router.get('/', auth, getNFTs);
router.post('/mynft', auth, getMyNFTs);
router.post('/setShowNFT', auth, setShowNFT);
router.get('/explore', getExplore);
router.get('/collections/:id', getCollections);

export default router;
