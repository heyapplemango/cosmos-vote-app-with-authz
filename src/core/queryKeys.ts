import type { ChainId } from '@/config/config';

export const queryKeys = {
  proposals: {
    votingPeriod: (chainId: ChainId) => ['proposals', 'voting-period', chainId] as const,
    voteStatus: (chainId: ChainId, proposalId: string, operatorAddress: string) =>
      ['proposals', 'vote-status', chainId, proposalId, operatorAddress] as const,
    voteStatusByProposal: (chainId: ChainId, proposalId: string) =>
      ['proposals', 'vote-status', chainId, proposalId] as const,
  },
  account: {
    walletBalance: (chainId: ChainId, address: string) =>
      ['account', 'wallet-balance', chainId, address] as const,
    authzGrant: (chainId: ChainId, operatorAddress: string, address: string) =>
      ['account', 'authz-grant', chainId, operatorAddress, address] as const,
  },
};
