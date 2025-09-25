import {AptosClient,Network,Provider} from "aptos";

export const NETWORK = "testnet";
export const NODE_URL = `https://fullnode.testnet.aptoslabs.com`;
// export const moduleAddress = '0xb8533e4a7ab7bdc888af3ad576b396a6ca97f1d542e131101246669297041ff4';
// export const hostAddress = '0xb8533e4a7ab7bdc888af3ad576b396a6ca97f1d542e131101246669297041ff4';

// Create client with proper configuration
export const client = new AptosClient(NODE_URL, {
  WITH_CREDENTIALS: false,
  TOKEN: undefined,
  USERNAME: undefined,
  PASSWORD: undefined,
  HEADERS: undefined,
  ENCODE_PATH: undefined,
});

// Create provider with explicit configuration
export const provider = new Provider(Network.TESTNET, {
  fullnode: NODE_URL,
  indexer: "https://indexer-testnet.staging.gcp.aptosdev.com/v1/graphql"
});

// On-chain account address that holds module `cupcake_finance`
// This is the actual deployed contract address
export const cupcake_addr = '0x528720dd8dd1a9bd4e564c0a2e8eb7992e9813e5c7482b023b6732638a613add'

// Backward-compat: point legacy variable to the same address
export const meow_addr = cupcake_addr;

export const MODULE_NAME = 'cupcake_finance';

