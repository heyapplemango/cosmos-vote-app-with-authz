import { fromBase64 } from '@cosmjs/encoding';
import { Int53 } from '@cosmjs/math';
import { makeAuthInfoBytes, makeSignDoc } from '@cosmjs/proto-signing';
import { PubKey } from 'cosmjs-types/cosmos/crypto/secp256k1/keys';
import { TxRaw } from 'cosmjs-types/cosmos/tx/v1beta1/tx';
import { Any } from 'cosmjs-types/google/protobuf/any';

import type { ChainId } from '@/config/config';
import useRestClientStore from '@/core/clients/useRestClientStore';

import type { OfflineDirectSigner } from '@cosmjs/proto-signing';
import type { SigningStargateClient, StdFee } from '@cosmjs/stargate';
import type { MsgExec } from 'cosmjs-types/cosmos/authz/v1beta1/tx';

type Message = {
  typeUrl: string;
  value: MsgExec;
};

interface AuthAccountResponse {
  account: {
    account_number: string;
    sequence: string;
    base_account?: {
      account_number: string;
      sequence: string;
    };
  };
}

type SignDirectAuthzVoteParams = {
  client: SigningStargateClient;
  signer: OfflineDirectSigner;
  chainId: ChainId;
  signerAddress: string;
  messages: Message[];
  fee: StdFee;
  pubKeyTypeUrl: string;
};

export const signDirectAuthzVote = async ({
  client,
  signer,
  chainId,
  signerAddress,
  messages,
  fee,
  pubKeyTypeUrl,
}: SignDirectAuthzVoteParams) => {
  const accountResponse = await useRestClientStore
    .getState()
    .request<AuthAccountResponse>(chainId, `/cosmos/auth/v1beta1/accounts/${signerAddress}`);

  const accountNumber = Number(
    accountResponse.account.base_account?.account_number ?? accountResponse.account.account_number
  );
  const sequence = BigInt(
    accountResponse.account.base_account?.sequence ?? accountResponse.account.sequence
  );
  const signerAccount = (await signer.getAccounts()).find(
    account => account.address === signerAddress
  );

  if (!signerAccount) {
    throw new Error('Failed to retrieve account from signer');
  }

  const pubKey = Any.fromPartial({
    typeUrl: pubKeyTypeUrl,
    value: PubKey.encode({ key: signerAccount.pubkey }).finish(),
  });

  const txBodyBytes = client.registry.encode({
    typeUrl: '/cosmos.tx.v1beta1.TxBody',
    value: { messages },
  });
  const gasLimit = Int53.fromString(fee.gas).toNumber();
  const authInfoBytes = makeAuthInfoBytes(
    [{ pubkey: pubKey, sequence }],
    fee.amount,
    gasLimit,
    undefined,
    undefined
  );
  const signDoc = makeSignDoc(txBodyBytes, authInfoBytes, chainId, accountNumber);
  const { signed, signature } = await signer.signDirect(signerAddress, signDoc);

  return TxRaw.encode({
    bodyBytes: signed.bodyBytes,
    authInfoBytes: signed.authInfoBytes,
    signatures: [fromBase64(signature.signature)],
  }).finish();
};
