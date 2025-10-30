import axios from 'axios';
import { Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/Users';
import { IUser } from '../models/Users';
import { NFTModel } from '../models/NFTs';
import { INFT, NetworkType, Request } from '../types';
const fetch = require('node-fetch');

export const ObjectId = (id: string) => {
  try {
    return new mongoose.Types.ObjectId(id);
  } catch (error) {
    console.log('ObjectId', id);
  }
};

const moralisApikey =
  '9jyctyVsimYM0XJaUsm6yLRMB8TBlhCnP6RH6JD6FOi6LGPnpg6NJtnEkTEBhyqC';
const openSeaApikey = '72068b022909446e830208fa410442b3';

const Convert = (url: string) => {
  if (url?.indexOf('ipfs://') === 0) {
    return url.replace('ipfs://', 'https://ipfs.io/ipfs/');
  }
  return url;
};

const EthereumIcon = `https://space.yenft.io/ethereum.svg`;
const SolanaIcon = `https://space.yenft.io/solana.svg`;
const BSCIcon = `https://space.yenft.io/bsc.svg`;
const PolygonIcon = `https://space.yenft.io/polygon.svg`;
const MyAlgoIcon = `https://space.yenft.io/myalgo.svg`;
// const BSCIcon = `http://localhost:9003/bsc.svg`;
// const PolygonIcon = `http://localhost:9003/polygon.svg`;
// const MyAlgoIcon = `http://localhost:9003/myalgo.svg`;


const ethereumNetwork: NetworkType = {
  name: 'ethereum',
  icon: EthereumIcon
};

const BSCNetwork: NetworkType = {
  name: 'BSC',
  icon: BSCIcon
};

const polygonNetwork: NetworkType = {
  name: 'Polygon',
  icon: PolygonIcon
};

const solanaNetwork: NetworkType = {
  name: 'solana',
  icon: SolanaIcon
};

const myalgoNetwork: NetworkType = {
  name: 'Algorand',
  icon: MyAlgoIcon
};

const getSolanaNFTMoralis = async (address: string) => {
  try {
    const res = await axios.get(
      `https://solana-gateway.moralis.io/nft/mainnet/${address}/metadata`,
      {
        headers: { 'X-API-Key': moralisApikey }
      }
    );
    return res.data;
  } catch (error) {
    console.log("getSolanaNFTMoralis error");
    return null;
  }
};

const getNFTMoralis = async (results: any, address: string, chain: string, cursor: string, state: boolean) => {
  try {
    const { data } = await axios.get(
      'https://deep-index.moralis.io/api/v2/address/nft',
      {
        params: {
          normalizeMetadata: 'false',
          chain: chain,
          format: 'decimal',
          address,
          limit: 100,
          cursor: cursor
        },
        headers: { 'X-API-Key': moralisApikey }
      }
    );
    results = [...results, ...data.result];
    if (data.cursor !== null && !state) {
      const res: any = await getNFTMoralis(results, address, chain, data?.cursor, state);
      return res;
    } else {
      return results;
    }
  } catch (error) {
    console.log("getNFTMoralis error");
    return results;
  }
};


const getEthereumNFTOpenSea = async (results: any, owner: string, offset: number, state: boolean) => {
  try {
    const url = `https://api.opensea.io/api/v1/assets?owner=${owner}&offset=${offset * 100}&limit=100`;
    const options = {
      method: 'GET',
      headers: { 'X-API-Key': openSeaApikey }
    };
    const res = await fetch(url, options);
    const { assets } = await res.json();
    results = [...results, ...assets];
    if (assets.length === 100 && !state) {
      const results2: any = await getEthereumNFTOpenSea(results, owner, offset + 1, state);
      return results2;
    } else {
      return results
    }
  } catch (error) {
    console.log("getEthereumNFTOpenSea error");
    return results;
  }
};

const getNFT = async (metadataUri: string) => {
  try {
    const res = await axios.get(metadataUri);
    return res.data;
  } catch (error) {
    console.log("getNFT error");
    return null;
  }
};

const getEthereumNFTsOpenSea = async (address: string, state: boolean) => {
  const results: INFT[] = [];
  const assets = await getEthereumNFTOpenSea([], address, 0, state);
  for (const key in assets) {
    const nft = assets[key];
    results.push({
      ...nft,
      image: nft.image_url,
      video: nft.animation_url,
      network: ethereumNetwork
    });
  }
  return results;
};

const getNFTsMoralis = async (address: string, chain: string, network: any, state: boolean) => {
  const results: INFT[] = [];
  const data = await getNFTMoralis([], address, chain, null, state);
  for (const key in data) {
    const nft = data[key];
    let metadata1 = JSON.parse(nft.metadata);
    if (metadata1) {
      if (metadata1.image) {
        metadata1.image = Convert(metadata1.image);
      }
      results.push({
        ...metadata1,
        network: network
      });
    } else {
      let metadata2 = await getNFT(nft.token_uri);
      if (metadata2) {
        if (metadata2.image) {
          metadata2.image = Convert(metadata2.image);
        }
        results.push({
          ...metadata2,
          network: network
        });
      }
    }
  }
  return results;
};

const getNFTSolana = async (results: any, address: string, offset: number, state: boolean) => {
  try {
    const { data }: any = await axios.get(
      `https://api-mainnet.magiceden.dev/v2/wallets/${address}/tokens?offset=${offset * 100}&limit=100&listStatus=both`
    );
    results = [...results, ...data];
    if (data.length === 100 && !state) {
      const results2: any = await getNFTSolana(results, address, offset + 1, state);
      return results2;
    } else {
      return results
    }
  } catch (error) {
    console.log(`getNFTSolana error`);
    return results;
  }
}


const getSoalnaNFTs = async (address: string, state: boolean) => {
  const results: INFT[] = [];
  const res = await getNFTSolana(results, address, 0, state);
  return res.map((nft: any) => ({
    name: nft?.name,
    description: nft?.description || "",
    image: nft?.image,
    video: nft?.video || "",
    network: solanaNetwork
  }))
};

const getMyAlgoAssets = async (assetsId: string) => {
  try {
    const { data }: any = await axios.get(
      `https://node.algoexplorerapi.io/v2/assets/${assetsId}`,
      {
        maxContentLength: Infinity,
        headers: { 'content-type': "application/json; charset=UTF-8" }
      }
    );
    return data.params;
  } catch (error) {
    console.log(`getMyAlgoAssets error`);
    return {};
  }
}

const getMyAlgoNFTs = async (address: string, state: boolean) => {
  const results: INFT[] = [];
  try {
    const { data }: any = await axios.get(
      `https://node.algoexplorerapi.io/v2/accounts/${address}`,
      {
        maxContentLength: Infinity,
        headers: { 'content-type': "application/json; charset=UTF-8" }
      }
    );

    for (let key = 0; key < data.assets.length; key++) {
      if (state && key == 30) {
        return results;
      }
      const assets: any = await getMyAlgoAssets(data.assets[key]["asset-id"]);
      results.push({
        name: assets?.name,
        description: assets?.description || "",
        image: Convert(assets?.url),
        video: assets?.video || "",
        network: myalgoNetwork
      })
    }
    return results
  } catch (error) {
    console.log(`getMyAlgoNFTs error`);
    return results;
  }
};

export const getNFTs = async (req: Request, res: Response) => {
  const nfts = await NFTModel.find({ userId: req.userId, isShow: true });
  if (nfts.length) {
    res.json(nfts);
  } else {
    const user: IUser = await User.findById(req.userId);
    const results: any = await getUserNFTs(user, true);
    res.json(results);
    await getUserNFTs(user, false);
  }
};

export const getMyNFTs = async (req: Request, res: Response) => {
  const status = req.body.isShow ? req.body.isShow : false;
  let query: any = {
    userId: ObjectId(req.userId)
  }
  if (status === true) {
    query.isShow = true;
  }
  const results = await NFTModel.aggregate([
    {
      $match: query
    }, {
      $group: {
        _id: "$network",
        data: {
          $push: { _id: "$_id", name: "$name", description: "$description", image: "$image", video: "$video", isShow: "$isShow", userId: "$userId", network: "$network" }
        }
      }
    },
    {
      $sort: { "_id.name": -1 }
    }]);

  res.json(results);
};

const getChains = async (result: any, index: number) => {
  const temp = await NFTModel.aggregate([
    {
      $match: {
        isShow: true,
        userId: result[index]._id
      }
    },
    {
      $group: {
        _id: "$network.name",
      }
    }
  ]);
  result[index].addresses = temp.length;
  if (index !== result.length - 1) {
    const res: any = await getChains(result, index + 1);
    return res;
  } else {
    return result
  }
}

export const getExplore = async (req: Request, res: Response) => {
  const result = await User.aggregate([
    {
      $match: {
        isCreated: true
      }
    },
    {
      $lookup: {
        from: 'nfts',
        as: 'nfts',
        let: { userId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$userId', '$$userId'] },
                  { $eq: ['$isShow', true] },
                ]
              }
            }
          }
        ]
      }
    },
    {
      $match: {
        nfts: { $ne: [] }
      }
    },
    {
      $project: {
        _id: 1,
        addresses: 1,
        name: 1,
        bio: 1,
        avatar: 1,
        nonce: 1,
        status: 1,
        nftLength: { "$size": "$nfts" },
        nfts: {
          $slice: ["$nfts", 4]
        },
      }
    },
    {
      $sort: {
        nftLength: -1
      }
    },
  ]);
  const _res = await getChains(result, 0)
  res.json(_res);
};

export const getCollections = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user: IUser = await User.findById(id);
  const nfts = await NFTModel.aggregate([
    {
      $match: { userId: ObjectId(id), isShow: true }
    },
    {
      $group: {
        _id: "$network",
        data: {
          $push: { _id: "$_id", name: "$name", description: "$description", image: "$image", video: "$video", isShow: "$isShow", userId: "$userId", network: "$network" }
        }
      }
    },
    {
      $sort: { "_id.name": -1 }
    }
  ]);
  res.json({ nfts, user });
};

// export const getCollections_old = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   const user: IUser = await User.findById(id);
//   const ethereum = user.addresses.find((e: any) => e.type === 'ethereum');
//   const solana = user.addresses.find((e: any) => e.type === 'solana');
//   let nfts: INFT[] = [];
//   if (ethereum) {
//     const ethereumNFTs = await getEthereumNFTsOpenSea(ethereum.address);
//     nfts = [...nfts, ...ethereumNFTs];
//   }
//   if (solana) {
//     const solanaNFTs = await getSoalnaNFTs(solana.address);
//     nfts = [...nfts, ...solanaNFTs];
//   }
//   res.json({ nfts, user });
// };

export const setShowNFT = async (req: Request, res: Response) => {
  const nfts = req.body;
  nfts.map(async (item: any) => {
    await NFTModel.findByIdAndUpdate(item._id, { isShow: item.isShow });
  })
  res.json([]);
};

const getUserNFTs = async (user: any, state: boolean = false) => {
  const ethereum = user?.addresses?.find((e: any) => e.type === 'ethereum');
  const solana = user?.addresses?.find((e: any) => e.type === 'solana');
  const myalgo = user?.addresses?.find((e: any) => e.type === 'myalgo');
  let results: INFT[] = [];
  if (ethereum) {
    const ethereumNFTs = await getEthereumNFTsOpenSea(ethereum.address, state);
    results = [...results, ...ethereumNFTs];
    if (state && results.length >= 30) {
      return results
    }
    const BSCNFTs = await getNFTsMoralis(ethereum.address, "bsc", BSCNetwork, state);
    results = [...results, ...BSCNFTs];
    if (state && results.length >= 30) {
      return results
    }
    const polygonNFTs = await getNFTsMoralis(ethereum.address, "polygon", polygonNetwork, state);
    results = [...results, ...polygonNFTs];
    if (state && results.length >= 30) {
      return results
    }
  }
  if (solana) {
    const solanaNFTs = await getSoalnaNFTs(solana.address, state);
    results = [...results, ...solanaNFTs];
    if (state && results.length >= 30) {
      return results
    }
  }
  if (myalgo) {
    const myalgoNFTs = await getMyAlgoNFTs(myalgo.address, state);
    results = [...results, ...myalgoNFTs];
  }
  await saveNFTs(results, user._id);
  return results
};

const saveNFTs = async (data: any, userId: string) => {
  await NFTModel.deleteMany({ userId: ObjectId(userId) });
  data.map(async (item: any) => {
    const nftModel = new NFTModel();
    nftModel.userId = ObjectId(userId);
    nftModel.name = item.name;
    nftModel.description = item.description;
    nftModel.image = item.image;
    nftModel.video = item.video;
    nftModel.network = item.network;
    nftModel.isShow = true;
    await nftModel.save();
  })
}

const getRealTimeNFT = async (users: any, i: number) => {
  await getUserNFTs(users[i], false);
  if (i < users.length - 1) {
    await getRealTimeNFT(users, i + 1);
  }
}

export const getRealTimeNFTs = async () => {
  const users = await User.find({
    isCreated: true,
    status: true
  });
  getRealTimeNFT(users, 0);
}


// const init = async () => {
//   console.log("init");
//   // const res = await getMyAlgoNFTs("4NT3ZWQ3HLOGYLXCSVULJE72IV5V7DS5FDRJKTDUKGFOBAW35JXHGHYKC4");
//   // const res = await getNFTsMoralis("0x4305ee45178aAA26d2bD08208ea9d939408A6172", "bsc", BSCNetwork);
//   // const res = await getEthereumNFTsOpenSea("0xE202bfACd39f33D4C86A38d5BE9D95485043fC2b");
//   const res = await getUserNFTs(result[0], false);
//   console.log(res.length, "==>res");
// }

// init();