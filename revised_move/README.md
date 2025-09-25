# Cake Finance Move Package (Aptos)

This package contains the Move modules powering Cake Finance on Aptos, including token basket execution, rebalancing, and index fund mint/burn mechanics.

## Layout

```
revised_move/
├─ Move.toml
└─ sources/
   └─ cupcake_finance.move
```

Build outputs are generated under `build/` after compilation.

## Prerequisites
- Aptos CLI (`aptos`) installed
- Aptos account on devnet/testnet with funds

## Commands

Compile:

```
aptos move compile
```

Run unit tests:

```
aptos move test
```

Initialize a profile (once):

```
aptos init --profile cupcake --network testnet
```

Publish to testnet:

```
aptos move publish --profile cupcake
```

Record the package address from the publish output and set it as `REACT_APP_CONTRACT_ADDRESS` in `final-revised-client/.env`.

## Integration Notes
- Liquidswap router/pools are used for swaps; see dependencies in `build/.../dependencies`
- Safe arithmetic and token handling rely on Aptos and Move Stdlib
- Public entry functions in `cupcake_finance.move` are invoked by the frontend for basket invest/redemption, rebalancing, and index operations

## Security
- Access control is enforced in Move for admin-only functions
- Inputs are validated to prevent invalid basket weights and overflows
- Rebalance operations are bounded to minimize price impact

## Future Work
- Strategy marketplace, advanced rebalancing policies, and gas optimizations

