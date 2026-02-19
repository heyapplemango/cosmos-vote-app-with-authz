import { useQueryClient } from '@tanstack/react-query';
import { MsgVote } from 'cosmjs-types/cosmos/gov/v1beta1/tx';

import type { ChainId } from '@/config/config';
import useAccount from '@/core/account/useAccount';
import useMutationWithToast from '@/core/toast/useMutationWithToast';

import { DEFAULT_VOTE_FEE_MULTIPLIER, invalidateVoteQueries } from './voteMutation';

import type { VoteMutationInput } from './voteMutation';

const useVote = (chainId: ChainId) => {
  const queryClient = useQueryClient();
  const { address, chainConfig, client } = useAccount(chainId);

  return useMutationWithToast<VoteMutationInput>({
    chainId,
    mutationFn: async ({ option, proposalId }) => {
      if (!client || !address) {
        throw new Error('Wallet is not connected');
      }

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
          grantee: address,
          msgs: [msgVote],
        },
      };

      return client.signAndBroadcast(address, [msgExec], DEFAULT_VOTE_FEE_MULTIPLIER);
    },
    onSuccess: (_, variables) => {
      invalidateVoteQueries(queryClient, chainId, variables.proposalId);
    },
  });
};

export default useVote;
