# Cake Finance

DeFi made easy on Aptos. Cake Finance lets anyone invest in diversified crypto strategies through token baskets, automated rebalancing, and index funds — powered by on-chain Move smart contracts and a React + Tailwind frontend.

This README is tailored for a hackathon panel: it explains the problem, solution, demo flow, architecture, and how to run everything locally.

## TL;DR

- One-click exposure to curated token baskets on Aptos
- Automated portfolio rebalancer to maintain target allocations
- Index fund protocol with mint/burn of index share tokens
- Built on Aptos and integrated with Liquidswap for swaps/liquidity
- Modern React frontend with real-time portfolio visuals

---

## Problem

DeFi is powerful but hard for newcomers. Building and rebalancing diversified portfolios across multiple tokens, swaps, and fees is complex and error-prone. Most users lack the time or expertise to maintain allocations or evaluate strategies.

## Solution

Cake Finance abstracts complexity with: 

- Token baskets you can buy with a single APT deposit (1-to-N swaps)
- Automated rebalancing toward target weights over time
- Index funds where deposits mint index share tokens, and redemptions burn them to withdraw underlying value

All of this is executed on Aptos using Move modules, with transparent math and auditable state.

---

## Key Features

### Token Baskets
- Pre-built and custom baskets with adjustable weights
- Single-deposit 1-to-N swap flow via Liquidswap router
- Basket composition visualization and expected fill

### Automatic Portfolio Rebalancer
- Drift detection from target weights
- Periodic rebalancing swaps to minimize slippage and fees

### Index Fund Protocol
- Deposit APT -> protocol swaps to target tokens and mints index shares
- Withdraw by burning index shares -> receive proportional underlying

### UX & Analytics
- Dashboard for holdings, performance, recent investments
- Guided flows: get started, select tokens, create investments
- Notifications and timeline for actions

---

## Architecture

```
Repo Root
├─ final-revised-client/        # React app (CRACO + Tailwind)
│  ├─ src/
│  │  ├─ components/           # TokenBaskets, IndexFundProtocol, etc.
│  │  ├─ webpages/             # Home, UserDashboard, Reports, etc.
│  │  └─ contexts/             # NotificationContext
│  └─ public/                  # static assets + 3D scene
└─ revised_move/               # Move package (Aptos)
   ├─ sources/                 # cupcake_finance.move
   └─ Move.toml                # package config
```

- On-chain: `revised_move/sources/cupcake_finance.move` integrates with Aptos Stdlib and Liquidswap for routing and pool interactions
- Frontend: `final-revised-client` implements flows for baskets, indexing, portfolio, and analytics
- Build artifacts exist under `revised_move/build` and `final-revised-client/build`

---

## Demo Guide (5–7 minutes)

1) Landing overview (Home)
- Show value prop and quick nav into Token Baskets or Index Funds

2) Create/Invest in a Basket
- Open `TokenBaskets` component page
- Pick pre-built basket, adjust weights, enter APT deposit, confirm preview
- Execute “Invest” and show confirmation + position update

3) Rebalancing
- Demonstrate how target vs current allocations are displayed
- Trigger a simulated rebalance (or describe scheduled on-chain action) and show updated weights

4) Index Fund
- Navigate to `IndexFundProtocol`
- Deposit APT, mint index shares, and display portfolio share
- Redeem a portion by burning shares and receiving underlying

5) Portfolio & Reports
- Show `UserDashboard` or `InvestmentPortfolio` for holdings and history

Talking points: simplicity (1-to-N swaps), safety (Aptos + audited libs), composability (Liquidswap), and UX polish.

---

## Quickstart

### Prerequisites
- Node.js 18+
- pnpm or npm
- Aptos CLI (`aptos`) and an Aptos devnet/testnet account

### Environment Variables
Create `.env` in `final-revised-client/` with values appropriate for your environment:

```
REACT_APP_NETWORK=testnet
REACT_APP_NODE_URL=https://fullnode.testnet.aptoslabs.com/v1
REACT_APP_FAUCET_URL=https://faucet.testnet.aptoslabs.com
REACT_APP_CONTRACT_ADDRESS=<deployed_cake_finance_address>
```

### Frontend: run locally

```
cd final-revised-client
npm install
npm start
```

Open `http://localhost:3000`.

### Move: build, test, and publish (testnet)

```
cd revised_move
aptos move compile
aptos move test
aptos init --profile cake --network testnet
aptos move publish --profile cake
```

Record the published package address and set it as `REACT_APP_CONTRACT_ADDRESS`.

---

## Integration Details

- Swaps & Liquidity: integrates Liquidswap modules under `revised_move/build/.../dependencies/Liquidswap*`
- Types & Math: uses Aptos Stdlib and Move Stdlib for safe arithmetic and token handling
- Frontend contract calls: encapsulated within components like `TokenBaskets.jsx`, `IndexFundProtocol.jsx`, and `PortfolioRebalancer.jsx`

---

## Security & Constraints

- Move modules restrict unauthorized mint/burn and access to admin-only operations
- Rebalance operations are bounded to minimize price impact
- Inputs validated on both client and on-chain where applicable

---

## Roadmap

- Strategy marketplace for community-created baskets
- Advanced rebalancing (TWAP, volatility-aware)
- Gas optimizations; batch execution
- Deeper analytics and on-chain performance attribution

---

## Credits

- Built with Aptos Move, Liquidswap, React, Tailwind, and CRACO
- Hackathon team: Cake Finance

