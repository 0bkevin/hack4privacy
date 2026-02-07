export const CHAIN = {
  name: "Arbitrum One",
  chainId: 42161,
  rpcUrl: process.env.NEXT_PUBLIC_ARBITRUM_RPC ?? "https://arb1.arbitrum.io/rpc"
};

export const CONTRACTS = {
  impactBond1155: process.env.NEXT_PUBLIC_IMPACT_BOND_1155 ?? "0x0000000000000000000000000000000000000000",
  bondWrapper: process.env.NEXT_PUBLIC_BOND_WRAPPER ?? "0x0000000000000000000000000000000000000000",
  impactOracle: process.env.NEXT_PUBLIC_IMPACT_ORACLE ?? "0x0000000000000000000000000000000000000000",
  eligibilityRegistry: process.env.NEXT_PUBLIC_ELIGIBILITY_REGISTRY ?? "0x0000000000000000000000000000000000000000"
};

export const IEXEC = {
  smsUrl: process.env.NEXT_PUBLIC_IEXEC_SMS ?? "https://sms.iex.ec",
  resultProxyUrl: process.env.NEXT_PUBLIC_IEXEC_RESULT_PROXY ?? "https://resultproxy.iex.ec",
  blockchainUrl: process.env.NEXT_PUBLIC_IEXEC_CHAIN ?? "https://bellecour.iex.ec"
};
