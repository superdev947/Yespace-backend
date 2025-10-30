import { Response } from 'express';
import { validationResult } from 'express-validator';
import HttpStatusCodes from 'http-status-codes';
import User, { IUser } from '../models/Users';
import { Request, Payload } from '../types';
import jwt from 'jsonwebtoken';
import { sign } from 'tweetnacl';
import { decode } from 'bs58';
import { bufferToHex } from 'ethereumjs-util';
import { recoverPersonalSignature } from 'eth-sig-util';

export const checkAddress = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ errors: errors.array() });
  }
  const { address, type } = req.body;
  const user: IUser = await User.findOne({
    'addresses.address': {
      $regex: new RegExp('^' + address.toLowerCase(), 'i')
    },
    'addresses.type': type
  });
  if (!user) {
    return res.json({ status: false });
  } else if (!user.status) {
    return res.status(400).json('Account has been blocked.');
  }
  return res.json({ address, type, nonce: user.nonce, status: true });
};

export const signupAddress = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ errors: errors.array() });
  }
  const { address, type } = req.body;
  const exists: IUser = await User.findOne({
    'addresses.address': {
      $regex: new RegExp('^' + address.toLowerCase(), 'i')
    },
    'addresses.type': type
  });
  if (exists) {
    return res.status(400).json(`Address is used by another account.`);
  }
  const user = new User({
    addresses: [{ address, type }],
    nonce: Date.now(),
    status: true
  });
  const result = await user.save();
  if (!result) {
    return res.status(400).json('error');
  } else {
    return res.json({ address, type, nonce: user.nonce });
  }
};

export const signinAddress = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST)
      .json({ errors: errors.array() });
  }
  const { signature, address, type } = req.body;
  try {
    const user: IUser = await User.findOne({
      'addresses.address': {
        $regex: new RegExp('^' + address.toLowerCase(), 'i')
      },
      'addresses.type': type
    });
    if (!user) {
      return res
        .status(400)
        .json(`User with publicAddress ${address} is not found.`);
    } else if (!user.status) {
      return res.status(400).json('Account has been blocked.');
    }
    const msg = `yenft: ${user.nonce}`;
    if (type === 'ethereum') {
      const msgBufferHex = bufferToHex(Buffer.from(msg, 'utf8'));
      const account = recoverPersonalSignature({
        data: msgBufferHex,
        sig: signature
      });
      if (account.toLowerCase() !== address.toLowerCase()) {
        return res.status(400).json('Signature verification failed.');
      }
    } else if (type === 'solana') {
      const verified = sign.detached.verify(
        new TextEncoder().encode(msg),
        decode(signature),
        decode(address)
      );
      if (!verified) {
        return res.status(400).json('Signature verification failed.');
      }
    }
    user.nonce = Date.now();
    await user.save();
    const payload: Payload = {
      userId: user._id
    };
    jwt.sign(
      payload,
      process.env.JWTSECRET,
      { expiresIn: process.env.JWTEXPIRATION },
      async (err, token) => {
        if (err) throw err;
        res.json({ token, user });
      }
    );
  } catch (err) {
    res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).send('Server Error');
  }
};

export const updateAccount = async (req: Request, res: Response) => {
  if (req.body.name) {
    const exists = await User.findOne({
      _id: { $ne: req.userId },
      name: req.body.name
    });
    if (exists) {
      return res.status(400).json({ existsName: true });
    }
  }
  const result: IUser = await User.findByIdAndUpdate(req.userId, req.body, {
    new: true
  });
  return res.json(result);
};

export const updateWallet = async (req: Request, res: Response) => {
  const { address, connected, type } = req.body;
  const existsAddress: IUser = await User.findOne({
    _id: { $ne: req.userId },
    'addresses.address': {
      $regex: new RegExp('^' + address.toLowerCase(), 'i')
    },
    'addresses.type': type
  });
  if (existsAddress) {
    return res.status(400).json(`Address is used by another account.`);
  }
  const user: IUser = await User.findById(req.userId);
  const addresses = user?.addresses?.map((item: any) => item);
  const exists = addresses?.find((e: any) => e.address === address);
  if (connected && !exists) {
    if (addresses) {
      const result = await User.findByIdAndUpdate(
        req.userId,
        {
          addresses: [...addresses, { address, type }]
        },
        {
          new: true
        }
      );
      res.json(result);
    } else {
      const result = await User.findByIdAndUpdate(
        req.userId,
        {
          addresses: [{ address, type }]
        },
        {
          new: true
        }
      );
      res.json(result);
    }
  } else if (!connected && exists) {
    const result = await User.findByIdAndUpdate(
      req.userId,
      {
        addresses: addresses.filter((e: any) => e.address !== address)
      },
      {
        new: true
      }
    );
    res.json(result);
  } else {
    res.json(user);
  }
};

export const getAccount = async (req: Request, res: Response) => {
  const result: IUser = await User.findById(req.userId);
  res.json(result);
};
