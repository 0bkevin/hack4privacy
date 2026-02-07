import "dotenv/config";
import {
  createPublicClient,
  createWalletClient,
  encodeFunctionData,
  http,
  parseAbi
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { IExecWeb3mail } from "@iexec/web3mail";

const RPC_URL = process.env.ARBITRUM_RPC;
const PRIVATE_KEY = process.env.SETTLEMENT_PRIVATE_KEY;
const BOND_ADDRESS = process.env.IMPACT_BOND_1155;
const CHAIN_ID = Number(process.env.CHAIN_ID || 42161);
const WEB3MAIL_TO = process.env.WEB3MAIL_TO;
const IEXEC_WEB3MAIL_KEY = process.env.IEXEC_WEB3MAIL_KEY;

if (!RPC_URL || !BOND_ADDRESS) {
  throw new Error("Missing ARBITRUM_RPC or IMPACT_BOND_1155 env vars.");
}

const bondAbi = parseAbi([
  "event ImpactVerified(uint256 indexed projectId, uint256 impactScoreBps, bytes32 dataHash)",
  "function distribute(uint256 projectId)"
]);

const publicClient = createPublicClient({
  chain: {
    id: CHAIN_ID,
    name: "Arbitrum",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: { default: { http: [RPC_URL] } }
  },
  transport: http(RPC_URL)
});

const account = PRIVATE_KEY ? privateKeyToAccount(PRIVATE_KEY) : null;
const walletClient = account
  ? createWalletClient({
      account,
      chain: publicClient.chain,
      transport: http(RPC_URL)
    })
  : null;

async function settleProject(projectId) {
  if (!walletClient) {
    console.warn("No SETTLEMENT_PRIVATE_KEY provided. Skipping settlement.");
    return;
  }

  const calldata = encodeFunctionData({
    abi: bondAbi,
    functionName: "distribute",
    args: [projectId]
  });

  const hash = await walletClient.sendTransaction({
    to: BOND_ADDRESS,
    data: calldata,
    value: 0n
  });

  console.log(`Settlement tx sent for project ${projectId}: ${hash}`);
  await sendImpactReport(projectId, hash);
}

async function sendImpactReport(projectId, txHash) {
  if (!WEB3MAIL_TO || !IEXEC_WEB3MAIL_KEY) {
    console.warn("Web3Mail env vars missing. Skipping report.");
    return;
  }

  try {
    const web3mail = new IExecWeb3mail({
      ethProvider: IEXEC_WEB3MAIL_KEY
    });
    await web3mail.sendEmail({
      to: WEB3MAIL_TO,
      subject: `Rhizome impact settlement for project ${projectId}`,
      content: `Your impact bond settlement is complete. Transaction hash: ${txHash}`
    });
    console.log(`Web3Mail sent to ${WEB3MAIL_TO}`);
  } catch (error) {
    console.error("Web3Mail send failed:", error);
  }
}

function startWatcher() {
  console.log("Rhizome settlement worker online.");
  publicClient.watchEvent({
    address: BOND_ADDRESS,
    event: bondAbi[0],
    onLogs: async (logs) => {
      for (const log of logs) {
        const projectId = log.args.projectId;
        console.log(`Impact verified for project ${projectId}. Triggering settlement.`);
        await settleProject(projectId);
      }
    }
  });
}

startWatcher();
