import type { ChainId } from '@/config/config';
import { queryKeys } from '@/core/queryKeys';

import type { QueryClient } from '@tanstack/react-query';

export type VoteMutationInput = {
  proposalId: string;
  option: number;
};

export const DEFAULT_VOTE_GAS = '300000';
export const DEFAULT_VOTE_FEE_MULTIPLIER = 1.7;

export const invalidateVoteQueries = (
  queryClient: QueryClient,
  chainId: ChainId,
  proposalId: string
) => {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.proposals.votingPeriod(chainId),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.proposals.voteStatusByProposal(chainId, proposalId),
  });
};
