import type { ChainId } from '@/config/config';
import useRestClientStore from '@/core/clients/useRestClientStore';
import { createNotSubmittedVoteStatus } from '@/core/proposal/type';
import type { ProposalVoteStatus, VoteOptionType } from '@/core/proposal/type';

const BETA_GOV_MODULE_CHAIN_IDS: ChainId[] = ['pacific-1'];

interface VoteResponse {
  vote?: {
    options?: Array<{
      option: VoteOptionType;
      weight: string;
    }>;
  };
}

const fetchProposalVoteStatus = async (
  chainId: ChainId,
  address: string,
  proposalId: string
): Promise<ProposalVoteStatus> => {
  try {
    const apiVersion = BETA_GOV_MODULE_CHAIN_IDS.includes(chainId) ? 'v1beta1' : 'v1';
    const path = `/cosmos/gov/${apiVersion}/proposals/${proposalId}/votes/${address}`;

    const response = await useRestClientStore.getState().request<VoteResponse>(chainId, path);

    if (!response.vote?.options || response.vote.options.length === 0) {
      return createNotSubmittedVoteStatus(proposalId);
    }

    const option =
      response.vote.options.length > 1
        ? response.vote.options[response.vote.options.length - 1]
        : response.vote.options[0];

    return {
      proposalId,
      option: {
        option: option.option,
        weight: option.weight,
      },
    };
  } catch {
    return createNotSubmittedVoteStatus(proposalId);
  }
};

export default fetchProposalVoteStatus;
