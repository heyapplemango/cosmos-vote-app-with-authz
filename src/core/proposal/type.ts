import type { ChainId } from '@/config/config';

export type Proposal = {
  id: string;
  title: string;
  chainId: ChainId;
};

export type VoteOption = {
  option: VoteOptionType;
  weight: string;
};

export type VoteOptionType =
  | 'VOTE_OPTION_YES'
  | 'VOTE_OPTION_NO'
  | 'VOTE_OPTION_NO_WITH_VETO'
  | 'VOTE_OPTION_ABSTAIN'
  | 'VOTE_OPTION_NOT_SUBMITTED';

export type VoteOptionText = 'Yes' | 'No' | 'No with Veto' | 'Abstain' | 'Not Submitted';

export type ProposalVoteStatus = {
  proposalId: string;
  option: VoteOption;
};

export const NOT_SUBMITTED_VOTE_OPTION: VoteOption = {
  option: 'VOTE_OPTION_NOT_SUBMITTED',
  weight: '0',
};

export const createNotSubmittedVoteStatus = (proposalId: string): ProposalVoteStatus => ({
  proposalId,
  option: { ...NOT_SUBMITTED_VOTE_OPTION },
});

export const voteOptionLabelMap: Record<VoteOptionType, VoteOptionText> = {
  VOTE_OPTION_YES: 'Yes',
  VOTE_OPTION_NO: 'No',
  VOTE_OPTION_NO_WITH_VETO: 'No with Veto',
  VOTE_OPTION_ABSTAIN: 'Abstain',
  VOTE_OPTION_NOT_SUBMITTED: 'Not Submitted',
};
