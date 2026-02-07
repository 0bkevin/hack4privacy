import "dotenv/config";
import { IExec } from "iexec";

const iexec = new IExec({
  ethProvider: process.env.IEXEC_PRIVATE_KEY,
  smsURL: process.env.IEXEC_SMS_URL,
  resultProxyURL: process.env.IEXEC_RESULT_PROXY,
  chainUrl: process.env.IEXEC_CHAIN
});

async function main() {
  const protectedData = process.env.PROTECTED_DATA;
  const app = process.env.ELIGIBILITY_APP;
  const investor = process.env.INVESTOR_ADDRESS;

  if (!protectedData || !app || !investor) {
    throw new Error("Missing PROTECTED_DATA, ELIGIBILITY_APP, or INVESTOR_ADDRESS in env.");
  }

  const result = await iexec.processProtectedData({
    protectedData,
    app,
    params: {
      investor
    }
  });

  console.log("Eligibility task created:", result.taskId);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
