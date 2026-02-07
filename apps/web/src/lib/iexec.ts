import { IExecDataProtector } from "@iexec/dataprotector";
import type { Address } from "viem";
import { IEXEC } from "@/lib/config";

export type ProtectedDataParams = {
  file: File;
  name: string;
  mimeType?: string;
};

export async function createDataProtector(signer: { getAddress: () => Promise<string>; provider: any }) {
  return new IExecDataProtector(signer, {
    smsUrl: IEXEC.smsUrl,
    resultProxyUrl: IEXEC.resultProxyUrl,
    blockchainUrl: IEXEC.blockchainUrl
  });
}

export async function protectEvidence(
  protector: IExecDataProtector,
  params: ProtectedDataParams
) {
  const { file, name, mimeType } = params;
  const arrayBuffer = await file.arrayBuffer();
  return protector.protectData({
    data: { file: new Blob([arrayBuffer]), name, mimeType }
  });
}

export async function grantAccessToAuditor(
  protector: IExecDataProtector,
  protectedDataAddress: Address,
  auditorApp: Address,
  requester?: Address
) {
  return protector.grantAccess({
    protectedData: protectedDataAddress,
    authorizedApp: auditorApp,
    authorizedUser: requester
  });
}

export async function runProtectedAudit(
  protector: IExecDataProtector,
  protectedDataAddress: Address,
  auditorApp: Address,
  requesterSecret: string
) {
  return protector.processProtectedData({
    protectedData: protectedDataAddress,
    app: auditorApp,
    requestArgs: {
      workerpool: undefined,
      beneficiary: undefined,
      callback: undefined,
      params: { requesterSecret }
    }
  });
}
