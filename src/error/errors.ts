import type { BroadcastTxError } from '@cosmjs/stargate';

export interface MsgData {
  msgType: string;
  data: Uint8Array;
}

export const cosmosClientNotSetError = Error(`Cosmos Client is not set.`);
export const unsupportedChainError = (chainId: string) =>
  Error(`Not supported chain id: ${chainId}`);
export const unsupportedApproveTokenError = (token: string) =>
  Error(`Unsupported approve token error: ${token}`);
export const needKeplrInstallError = Error(`Please install keplr extension`);
export const clientOrAddressError = Error(`Client or address is null`);

export class RequestRejectedError extends Error {
  constructor() {
    super(`The transaction request has been rejected.`);
    this.name = `RequestRejectedError`;
  }
}

export class NeedKeplrInstallError extends Error {
  constructor() {
    super(`Please install keplr extension`);
    this.name = `NeedKeplrInstallError`;
  }
}

export class KeplrError extends Error {
  error: BroadcastTxError;
  constructor(error: BroadcastTxError) {
    super(`Failed to send transaction`);
    this.name = `KeplrError`;
    this.error = error;
    this.stack = error.stack;
    this.cause = error.cause;
  }
}
