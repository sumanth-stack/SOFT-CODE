# Crypto Wallet UI

A React app to connect to MetaMask, view balance, send ETH, and browse transaction history.

## Features

- **Connect MetaMask** – One-click connection via ethers.js
- **Wallet Balance** – Live ETH balance with refresh
- **Transaction History** – Fetched from Etherscan (Ethereum mainnet)
- **Send ETH** – Send to any address with amount validation

## Tech Stack

- React (Vite)
- Ethers.js v6
- Etherscan API (for transaction history)

## Getting Started

1. Install MetaMask browser extension from [metamask.io](https://metamask.io)
2. Install dependencies and run:

```bash
cd crypto-wallet
npm install
npm run dev
```

3. Open the URL in your browser and click **Connect MetaMask**

## Notes

- Works on Ethereum mainnet (transaction history uses Etherscan)
- Sending ETH requires sufficient balance + gas
- Transaction history shows recent on-chain txs and any sends made in this app
