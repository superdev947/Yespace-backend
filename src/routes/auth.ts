import { Router } from 'express';
import { check } from 'express-validator';
import auth from '../middleware/auth';
import {
  checkAddress,
  getAccount,
  signinAddress,
  signupAddress,
  updateAccount,
  updateWallet
} from '../controllers/auth';

const router: Router = Router();

router.post(
  '/check',
  [
    check('address', 'address is required').exists(),
    check('type', 'type is required').exists()
  ],
  checkAddress
);

router.post(
  '/signup',
  [
    check('address', 'address is required').exists(),
    check('type', 'type is required').exists()
  ],
  signupAddress
);

router.post(
  '/signin',
  [
    check('address', 'address is required').exists(),
    check('type', 'type is required').exists()
  ],
  signinAddress
);

router.get('/', auth, getAccount);
router.put('/wallet', auth, updateWallet);
router.put('/', auth, updateAccount);

export default router;
