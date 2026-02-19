import {
  BaseAccount,
  ChainRestAuthApi,
  ChainRestTendermintApi,
  CosmosTxV1Beta1Tx,
  createTransaction,
  getTxRawFromTxRawOrDirectSignResponse,
  MsgAuthzExec,
  MsgVote,
  TxRestClient,
} from '@injectivelabs/sdk-ts';
import { BigNumberInBase, DEFAULT_BLOCK_TIMEOUT_HEIGHT, getStdFee } from '@injectivelabs/utils';
import { useQueryClient } from '@tanstack/react-query';

import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useKeplrStore from '@/core/account/stores/useKeplrStore';
import useAccount from '@/core/account/useAccount';
import useEndpointStore from '@/core/clients/useEndpointStore';
import useMutationWithToast from '@/core/toast/useMutationWithToast';

import { invalidateVoteQueries } from './voteMutation';

import type { VoteMutationInput } from './voteMutation';
import type { BroadcastMode, SignDoc } from '@keplr-wallet/types';
import type { TxRaw } from 'cosmjs-types/cosmos/tx/v1beta1/tx';

const getBroadcastHash = async (chainId: ChainId, txRaw: TxRaw) => {
  const keplr = window.keplr;
  if (!keplr) {
    throw new Error('Keplr extension is not available');
  }

  const txBytes = CosmosTxV1Beta1Tx.TxRaw.encode(txRaw).finish();
  const broadcastResult = await keplr.sendTx(chainId, txBytes, 'sync' as BroadcastMode);
  if (!broadcastResult || broadcastResult.length === 0) {
    throw new Error('Failed to broadcast transaction');
  }

  return Buffer.from(broadcastResult).toString('hex');
};

const useEVMVote = (chainId: ChainId) => {
  const { chainConfig } = useAccount(chainId);
  const queryClient = useQueryClient();

  return useMutationWithToast<VoteMutationInput>({
    chainId,
    mutationFn: async ({ option, proposalId }) => {
      const offlineSigner = await useKeplrStore.getState().getSigner(chainId);
      const key = await useKeplrStore.getState().getKey(chainId);
      const restEndpoint =
        useEndpointStore.getState().getHealthyEndpoint(chainId, 'rest') ||
        chainConfigs[chainId].rest[0];

      const chainRestAuthApi = new ChainRestAuthApi(restEndpoint);
      const accountDetailsResponse = await chainRestAuthApi.fetchAccount(key.bech32Address);
      const baseAccount = BaseAccount.fromRestApi(accountDetailsResponse);

      const chainRestTendermintApi = new ChainRestTendermintApi(restEndpoint);
      const latestBlock = await chainRestTendermintApi.fetchLatestBlock();
      const timeoutHeight = new BigNumberInBase(latestBlock.header.height).plus(
        DEFAULT_BLOCK_TIMEOUT_HEIGHT
      );

      const voteMessage = MsgVote.fromJSON({
        proposalId: Number(proposalId),
        voter: chainConfig.operatorAddress,
        vote: option,
        metadata: '',
      });
      const message = MsgAuthzExec.fromJSON({
        grantee: key.bech32Address,
        msgs: voteMessage,
      });
      const { signDoc } = createTransaction({
        pubKey: Buffer.from(key.pubKey).toString('base64'),
        chainId,
        fee: getStdFee({}),
        message,
        sequence: baseAccount.sequence,
        timeoutHeight: timeoutHeight.toNumber(),
        accountNumber: baseAccount.accountNumber,
      });

      const directSignResponse = await offlineSigner.signDirect(
        key.bech32Address,
        signDoc as unknown as SignDoc
      );
      const txRaw = getTxRawFromTxRawOrDirectSignResponse(directSignResponse as unknown as TxRaw);
      const txHash = await getBroadcastHash(chainId, txRaw);

      return new TxRestClient(restEndpoint).fetchTxPoll(txHash);
    },
    onSuccess: (_, variables) => {
      invalidateVoteQueries(queryClient, chainId, variables.proposalId);
    },
  });
};

export default useEVMVote;
