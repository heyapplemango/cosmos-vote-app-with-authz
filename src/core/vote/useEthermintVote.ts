import { useQueryClient } from '@tanstack/react-query';
import { MsgVote } from 'cosmjs-types/cosmos/gov/v1beta1/tx';

import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useKeplrStore from '@/core/account/stores/useKeplrStore';
import useAccount from '@/core/account/useAccount';
import useRpcClientStore from '@/core/clients/useRpcClientStore';
import useMutationWithToast from '@/core/toast/useMutationWithToast';

import { signDirectAuthzVote } from './signDirectAuthzVote';
import {
  DEFAULT_VOTE_FEE_MULTIPLIER,
  DEFAULT_VOTE_GAS,
  invalidateVoteQueries,
} from './voteMutation';

import type { VoteMutationInput } from './voteMutation';
import type { OfflineDirectSigner } from '@cosmjs/proto-signing';
import type { StdFee } from '@cosmjs/stargate';

const useEthermintVote = (chainId: ChainId) => {
  const queryClient = useQueryClient();
  const { address } = useAccount(chainId);
  const chainConfig = chainConfigs[chainId];

  return useMutationWithToast<VoteMutationInput>({
    chainId,
    mutationFn: async ({ option, proposalId }) => {
      const signerAddress = address;
      if (!signerAddress) {
        throw new Error('Wallet is not connected');
      }

      const offlineSigner = (await useKeplrStore
        .getState()
        .getSigner(chainId)) as unknown as OfflineDirectSigner;
      const client = await useRpcClientStore.getState().getClient(chainId);

      const msgVote = {
        typeUrl: '/cosmos.gov.v1beta1.MsgVote',
        value: MsgVote.encode(
          MsgVote.fromPartial({
            proposalId: BigInt(proposalId),
            voter: chainConfig.operatorAddress,
            option,
          })
        ).finish(),
      };
      const msgExec = {
        typeUrl: '/cosmos.authz.v1beta1.MsgExec',
        value: {
          grantee: signerAddress,
          msgs: [msgVote],
        },
      };
      const fee: StdFee = {
        amount: [
          {
            denom: chainConfig.denom,
            amount: (DEFAULT_VOTE_FEE_MULTIPLIER * 1e6).toString(),
          },
        ],
        gas: DEFAULT_VOTE_GAS,
      };

      const txBytes = await signDirectAuthzVote({
        client,
        signer: offlineSigner,
        chainId,
        signerAddress,
        messages: [msgExec],
        fee,
        pubKeyTypeUrl: '/ethermint.crypto.v1.ethsecp256k1.PubKey',
      });
      const result = await client.broadcastTx(txBytes);

      if (result.code !== 0) {
        throw new Error(`Transaction failed: ${result.transactionHash}`);
      }

      return result;
    },
    onSuccess: (_, variables) => {
      invalidateVoteQueries(queryClient, chainId, variables.proposalId);
    },
  });
};

export default useEthermintVote;
