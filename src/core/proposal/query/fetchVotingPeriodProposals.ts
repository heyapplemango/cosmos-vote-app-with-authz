import { toast } from 'react-toastify';

import type { ChainId } from '@/config/config';
import useRestClientStore from '@/core/clients/useRestClientStore';
import type { Proposal } from '@/core/proposal/type';

interface ProposalResponse {
  proposal_id?: string;
  id?: string;
  content?: { title: string };
  title?: string;
}

const BETA_GOV_MODULE_CHAIN_IDS: ChainId[] = ['pacific-1'];

const fetchVotingPeriodProposals = async (chainId: ChainId): Promise<Proposal[]> => {
  try {
    const apiVersion = BETA_GOV_MODULE_CHAIN_IDS.includes(chainId) ? 'v1beta1' : 'v1';
    const path = `/cosmos/gov/${apiVersion}/proposals?proposal_status=2`;

    const response = await useRestClientStore
      .getState()
      .request<{ proposals: ProposalResponse[] }>(chainId, path);

    if (!response.proposals || response.proposals.length === 0) {
      return [];
    }

    return response.proposals.map((proposal: ProposalResponse) => ({
      id: proposal.proposal_id || proposal.id || '',
      title: proposal.content?.title || proposal.title || 'Untitled',
      chainId,
    }));
  } catch (e) {
    const error = e as Error;
    toast.error(`Failed to fetch proposals: ${error.message} chainId: ${chainId}`);
    return [];
  }
};

export default fetchVotingPeriodProposals;
