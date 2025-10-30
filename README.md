# Yespace Backend

A TypeScript-based backend API for Yespace, a multi-chain NFT showcase platform supporting Ethereum, Solana, and other blockchain networks.

## 🚀 Features

- **Multi-Chain Wallet Authentication**: Support for Ethereum and Solana wallet addresses
- **NFT Management**: Fetch, display, and manage NFTs across multiple blockchain networks
- **User Profiles**: Create and customize user profiles with avatars and bios
- **NFT Collections**: Organize and showcase NFT collections
- **Secure Authentication**: JWT-based authentication with wallet signature verification
- **RESTful API**: Clean and organized API endpoints

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Blockchain**: 
  - Ethereum support via Web3.js
  - Solana support via @solana/web3.js
- **Authentication**: JWT (jsonwebtoken) with wallet signature verification
- **Validation**: express-validator

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or remote instance)
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/superdev947/Yespace-backend.git
   cd Yespace-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=433
   MONGOURL=mongodb://localhost:27017/yenft
   JWT_SECRET=your_jwt_secret_here
   ```

## 🚦 Running the Application

### Development Mode
```bash
npm run dev
```
This runs the server with nodemon and ts-node for hot reloading.

### Production Build
```bash
npm run tsc        # Compile TypeScript
npm start          # Run compiled JavaScript
```

### Watch Mode
```bash
npm run server     # Runs TypeScript compiler and nodemon concurrently
```

### NFT Sync Script
```bash
npm run nfts       # Run NFT synchronization script
```

## 📚 API Documentation

### Base URL
```
http://localhost:433/api
```

### Authentication Endpoints

#### Check Address
```http
POST /api/auth/check
Content-Type: application/json

{
  "address": "0x...",
  "type": "ethereum" | "solana"
}
```

#### Sign Up
```http
POST /api/auth/signup
Content-Type: application/json

{
  "address": "0x...",
  "type": "ethereum" | "solana"
}
```

#### Sign In
```http
POST /api/auth/signin
Content-Type: application/json

{
  "address": "0x...",
  "type": "ethereum" | "solana",
  "signature": "signed_message"
}
```

#### Get Account
```http
GET /api/auth
Authorization: Bearer <token>
```

#### Update Account
```http
PUT /api/auth
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Your Name",
  "bio": "Your bio",
  "avatar": "avatar_url"
}
```

#### Update Wallet
```http
PUT /api/auth/wallet
Authorization: Bearer <token>
Content-Type: application/json

{
  "address": "new_wallet_address",
  "type": "ethereum" | "solana"
}
```

### NFT Endpoints

#### Get All NFTs
```http
GET /api/nft
Authorization: Bearer <token>
```

#### Get My NFTs
```http
POST /api/nft/mynft
Authorization: Bearer <token>
```

#### Toggle NFT Visibility
```http
POST /api/nft/setShowNFT
Authorization: Bearer <token>
Content-Type: application/json

{
  "nftId": "nft_id",
  "isShow": true | false
}
```

#### Explore NFTs (Public)
```http
GET /api/nft/explore
```

#### Get Collections
```http
GET /api/nft/collections/:id
```

## 📁 Project Structure

```
Yespace-backend/
├── config/
│   └── database.ts          # MongoDB connection configuration
├── src/
│   ├── controllers/         # Request handlers
│   │   ├── auth.ts         # Authentication logic
│   │   └── nft.ts          # NFT-related logic
│   ├── middleware/
│   │   └── auth.ts         # JWT authentication middleware
│   ├── models/             # MongoDB schemas
│   │   ├── Users.ts        # User model
│   │   └── NFTs.ts         # NFT model
│   ├── routes/             # API route definitions
│   │   ├── index.ts        # Main router
│   │   ├── auth.ts         # Auth routes
│   │   └── nft.ts          # NFT routes
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   ├── index.ts            # Application entry point
│   └── nfts.ts             # NFT sync script
├── upload/                 # Static file uploads
├── package.json
├── tsconfig.json
├── tslint.json
└── README.md
```

## 🔐 Authentication Flow

1. **Check Address**: Verify if a wallet address is already registered
2. **Sign Up**: Create a new user account with wallet address
3. **Sign In**: Authenticate using wallet signature verification
   - Server provides a nonce
   - User signs the nonce with their wallet
   - Server verifies signature and issues JWT token
4. **Protected Routes**: Use JWT token in Authorization header

## 🌐 CORS Configuration

The API accepts requests from:
- `http://localhost:3000` (local development)
- `https://yespace-flame.vercel.app`
- `https://space.yenft.io`

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Run development server with hot reload |
| `npm run tsc` | Compile TypeScript to JavaScript |
| `npm run watch-tsc` | Watch mode for TypeScript compilation |
| `npm run deploy` | Run compiled production code |
| `npm run watch-deploy` | Watch mode for running compiled code |
| `npm run server` | Run both TypeScript compiler and server in watch mode |
| `npm start` | Start production server |
| `npm run nfts` | Run NFT synchronization script |

## 🔧 Configuration Files

- **tsconfig.json**: TypeScript compiler configuration
- **tslint.json**: TypeScript linting rules
- **package.json**: Dependencies and scripts

## 🚀 Deployment

### Heroku
The project includes a `heroku-postbuild` script that automatically compiles TypeScript during deployment:
```bash
git push heroku main
```

### Environment Variables
Make sure to set the following environment variables in your deployment platform:
- `PORT`
- `MONGOURL`
- `JWT_SECRET`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
