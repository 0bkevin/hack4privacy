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
  const app = process.env.AUDITOR_APP;
  const projectId = process.env.PROJECT_ID;

  if (!protectedData || !app || !projectId) {
    throw new Error("Missing PROTECTED_DATA, AUDITOR_APP, or PROJECT_ID in env.");
  }

  const result = await iexec.processProtectedData({
    protectedData,
    app,
    params: {
      projectId
    }
  });

  console.log("Audit task created:", result.taskId);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
