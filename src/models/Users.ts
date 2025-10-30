import { Document, model, Schema } from 'mongoose';

type Address = {
  address: string;
  type: string;
};

export type TUser = {
  addresses: Address[];
  name: string;
  bio: string;
  avatar: string;
  nonce: number;
  isCreated: boolean;
  status: boolean;
};

export interface IUser extends TUser, Document {}

const userSchema: Schema = new Schema({
  addresses: [
    {
      address: {
        type: String,
        required: true,
        unique: true
      },
      type: {
        type: String
      }
    }
  ],
  name: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: ''
  },
  nonce: {
    type: Number
  },
  isCreated: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    required: true,
    default: true
  }
});

const User = model<IUser>('User', userSchema);

export default User;
