import { useQueries } from '@tanstack/react-query';

import type { ChainId } from '@/config/config';
import { chainConfigs, chainIds } from '@/config/config';
import useAccount from '@/core/account/useAccount';
import useChainSelector from '@/core/account/useChainSelector';
import { queryKeys } from '@/core/queryKeys';

import fetchProposalVoteStatus from './query/fetchVotesStatus';
import fetchVotingPeriodProposals from './query/fetchVotingPeriodProposals';
import { createNotSubmittedVoteStatus } from './type';

import type { ProposalVoteStatus } from './type';

export interface ProposalWithVote {
  id: string;
  title: string;
  chainId: ChainId;
  voteStatus: ProposalVoteStatus;
}

const PROPOSAL_STALE_TIME = 5 * 60 * 1000;
const getVoteStatusKey = (chainId: ChainId, proposalId: string) => `${chainId}:${proposalId}`;

const useAllProposals = () => {
  const { selectedChainId } = useChainSelector();
  const { address } = useAccount(selectedChainId);

  const proposalQueries = useQueries({
    queries: chainIds.map(chainId => ({
      queryKey: queryKeys.proposals.votingPeriod(chainId),
      queryFn: () => fetchVotingPeriodProposals(chainId),
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: PROPOSAL_STALE_TIME,
    })),
  });

  const allProposals = proposalQueries
    .filter(query => query.isSuccess)
    .flatMap(query => query.data ?? []);

  const proposalsLoading = proposalQueries.some(query => query.isLoading);
  const proposalsError = proposalQueries.some(query => query.isError);

  const voteQueries = useQueries({
    queries: allProposals.map(proposal => ({
      queryKey: queryKeys.proposals.voteStatus(
        proposal.chainId,
        proposal.id,
        chainConfigs[proposal.chainId].operatorAddress
      ),
      queryFn: () =>
        fetchProposalVoteStatus(
          proposal.chainId,
          chainConfigs[proposal.chainId].operatorAddress,
          proposal.id
        ),
      enabled: Boolean(address),
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: PROPOSAL_STALE_TIME,
    })),
  });

  const votesLoading = voteQueries.some(query => query.isLoading);
  const votesError = voteQueries.some(query => query.isError);
  const voteStatusMap = new Map<string, ProposalVoteStatus>();

  allProposals.forEach((proposal, index) => {
    const voteStatus = voteQueries[index]?.data;
    if (!voteStatus) {
      return;
    }

    voteStatusMap.set(getVoteStatusKey(proposal.chainId, proposal.id), voteStatus);
  });

  const combinedProposals: ProposalWithVote[] = allProposals.map(proposal => {
    const voteStatus =
      voteStatusMap.get(getVoteStatusKey(proposal.chainId, proposal.id)) ??
      createNotSubmittedVoteStatus(proposal.id);

    return { ...proposal, voteStatus };
  });

  return {
    proposals: combinedProposals,
    isLoading: proposalsLoading || votesLoading,
    isError: proposalsError || votesError,
  };
};

export default useAllProposals;
