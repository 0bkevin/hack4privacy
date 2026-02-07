import { http, createPublicClient, parseAbi } from "viem";
import { CHAIN, CONTRACTS } from "@/lib/config";

export const impactBondAbi = parseAbi([
  "function createProject(string name,uint256 pricePerBond,uint256 totalSupply,uint256 targetScoreBps,uint256 yieldBps) returns (uint256)",
  "function buy(uint256 projectId,uint256 amount)",
  "function projects(uint256 projectId) view returns (address issuer,string name,uint256 pricePerBond,uint256 totalSupply,uint256 sold,uint256 targetScoreBps,uint256 impactScoreBps,uint256 yieldBps,uint256 escrowed,bool verified,bool settled,bytes32 dataHash)",
  "event ProjectCreated(uint256 indexed projectId,address indexed issuer,string name)",
  "event ImpactVerified(uint256 indexed projectId,uint256 impactScoreBps,bytes32 dataHash)"
]);

export const eligibilityRegistryAbi = parseAbi([
  "function isEligible(address investor) view returns (bool)"
]);

export const publicClient = createPublicClient({
  chain: {
    id: CHAIN.chainId,
    name: CHAIN.name,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: { default: { http: [CHAIN.rpcUrl] } }
  },
  transport: http(CHAIN.rpcUrl)
});

export const addresses = CONTRACTS;
