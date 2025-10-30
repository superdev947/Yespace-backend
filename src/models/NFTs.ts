import { Schema, model } from 'mongoose';

const nftSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'users'
  },
  name: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  video: {
    type: String,
    default: ''
  },
  network: {
    name: {
      type: String,
      required: true
    },
    icon: {
      type: String
    }
  },
  isShow: {
    type: Boolean,
    default: true
  }
});

export const NFTModel = model('nfts', nftSchema);
