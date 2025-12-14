# Mini Staking dApp

A simple staking application built on the IOTA blockchain that allows users to stake and unstake IOTA tokens.

## 📦 Package Information

**Package ID:** `0x3b23c2cd164b3ba9f4b177445de0f80a99a4e4add0cfd0b7ebe65a35a2454a83`

## 🏗️ Project Structure

```
mini_staking/
├── app/                      # Next.js app directory
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page
├── components/              # React components
│   ├── Provider.tsx         # IOTA wallet provider
│   ├── sample.tsx           # Main staking UI component
│   └── Wallet-connect.tsx   # Wallet connection component
├── contract/                # Move smart contract
│   └── mini_staking/
│       ├── Move.toml        # Move package configuration
│       └── sources/
│           └── mini_staking.move  # Staking contract
├── hooks/                   # React hooks
│   └── useContract.ts       # Contract interaction hook
├── lib/                     # Utility libraries
│   └── config.ts           # Network configuration
├── scripts/                 # Deployment scripts
│   ├── iota-deploy-wrapper.js
│   └── iota-generate-prompt-wrapper.js
└── public/                  # Static assets
```

## 📜 Smart Contract Logic

The staking contract (`mini_staking.move`) implements a simple staking mechanism:

### Data Structures

**StakingPool:**
- `id`: Unique object identifier
- `total_staked`: Total amount of IOTA staked in the pool
- `staked_balance`: Balance holding all staked tokens
- `stakes`: Table mapping user addresses to their staked amounts

### Core Functions

#### 1. `create_pool()`
- Creates and shares a new staking pool
- Initializes an empty pool with zero balance
- Makes the pool accessible to all users

#### 2. `stake(pool, stake_coin, ctx)`
- Allows users to stake IOTA tokens into the pool
- Parameters:
  - `pool`: The staking pool to stake into
  - `stake_coin`: The IOTA coin to stake
  - `ctx`: Transaction context
- Logic:
  - Adds coins to the pool's staked balance
  - Updates or creates user's stake record
  - Increments total staked amount

#### 3. `unstake(pool, amount, ctx)`
- Allows users to withdraw their staked tokens
- Parameters:
  - `pool`: The staking pool to unstake from
  - `amount`: Amount to unstake (in nanos)
  - `ctx`: Transaction context
- Logic:
  - Validates user has sufficient stake
  - Updates stake amount
  - Transfers tokens back to user
  - Removes stake record if fully unstaked
- Error Codes:
  - `ENoStake (1)`: User has no stake in the pool
  - `EInsufficientStake (2)`: Requested amount exceeds staked amount

#### 4. View Functions
- `get_stake_amount(pool, user)`: Returns user's staked amount
- `get_total_staked(pool)`: Returns total amount staked in pool

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- IOTA wallet (e.g., IOTA Wallet extension)
- IOTA testnet tokens

### Installation

1. Install dependencies:
```bash
npm install --legacy-peer-deps
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Deployment

Deploy the contract to IOTA network:
```bash
npm run iota-deploy
```

## 💻 Usage

### Frontend Features

1. **Create Pool**: Initialize a new staking pool (one-time setup)
2. **Stake Tokens**: Deposit IOTA tokens into the pool
3. **Unstake Tokens**: Withdraw your staked tokens
4. **View Stats**: See total staked amount in the pool

### Token Amounts

- All amounts are in **nanos** (1 IOTA = 1,000,000,000 nanos)
- Example: To stake 1 IOTA, enter `1000000000`

## 🔧 Technical Details

### Frontend Stack
- **Framework**: Next.js 16.0.3
- **UI Library**: Radix UI Themes
- **Wallet Integration**: @iota/dapp-kit
- **Blockchain SDK**: @iota/iota-sdk

### Smart Contract
- **Language**: Move
- **Platform**: IOTA blockchain
- **Pattern**: Shared object for multi-user access

## 📝 Key Features

✅ Simple stake/unstake functionality  
✅ No lock-up periods  
✅ Real-time balance updates  
✅ Transparent on-chain state  
✅ User-friendly interface  
✅ Wallet integration  

## 🔒 Security Notes

- This is a **test/demo contract** for learning purposes
- Always verify transactions in your wallet before confirming
- Keep your private keys secure
- Test with small amounts first

## 📚 Learn More

- [IOTA Documentation](https://wiki.iota.org/)
- [IOTA dApp Kit](https://github.com/iotaledger/dapp-kit)
- [Next.js Documentation](https://nextjs.org/docs)

## 📄 License

MIT

---

Built with ❤️ on IOTA
