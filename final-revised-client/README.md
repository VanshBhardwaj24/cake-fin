# Cake Finance Frontend (React + Tailwind)

This is the React application for Cake Finance on Aptos. It provides flows for token baskets, automated rebalancing, and an index fund interface, with analytics and a polished UX.

## Features
- Token baskets: pre-built/custom, 1-to-N swaps via Liquidswap
- Rebalancer: visualize drift and trigger rebalances
- Index fund: deposit APT to mint shares; redeem shares for underlying
- Dashboard: portfolio, recent investments, reports

## Quickstart

### Requirements
- Node.js 18+
- npm or pnpm

### Setup
Create `.env` in this folder:

```
REACT_APP_NETWORK=testnet
REACT_APP_NODE_URL=https://fullnode.testnet.aptoslabs.com/v1
REACT_APP_FAUCET_URL=https://faucet.testnet.aptoslabs.com
REACT_APP_CONTRACT_ADDRESS=<deployed_cupcake_finance_address>
```

Install and run:

```
npm install
npm start
```

Visit `http://localhost:3000`.

## Project Structure
- `src/components/` key UI modules like `TokenBaskets.jsx`, `IndexFundProtocol.jsx`, `PortfolioRebalancer.jsx`
- `src/webpages/` top-level routes like `Home.jsx`, `UserDashboard.jsx`, `Reports.jsx`
- `src/contexts/NotificationContext.jsx` in-app notifications

## Build

```
npm run build
```

Outputs production build to `build/`.

## Notes for Demo
- Preconfigure `.env` with your published Move package address
- Use a funded Aptos testnet account in your wallet
- Showcase basket creation, investment, a rebalance, and index fund mint/redeem
