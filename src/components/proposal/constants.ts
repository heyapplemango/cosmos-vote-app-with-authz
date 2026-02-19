import type { VoteOptionType } from '@/core/proposal/type';

export const VoteOptionColorMap: Record<VoteOptionType, string> = {
  VOTE_OPTION_YES: 'bg-vote-yes',
  VOTE_OPTION_NO: 'bg-vote-no',
  VOTE_OPTION_NO_WITH_VETO: 'bg-vote-veto',
  VOTE_OPTION_ABSTAIN: 'bg-vote-abstain',
  VOTE_OPTION_NOT_SUBMITTED: 'bg-purple',
};

export const VoteOptions: VoteOptionType[] = [
  'VOTE_OPTION_YES',
  'VOTE_OPTION_NO',
  'VOTE_OPTION_NO_WITH_VETO',
  'VOTE_OPTION_ABSTAIN',
];

export const VoteOptionValueMap: Record<VoteOptionType, number> = {
  VOTE_OPTION_YES: 1,
  VOTE_OPTION_NO: 3,
  VOTE_OPTION_NO_WITH_VETO: 4,
  VOTE_OPTION_ABSTAIN: 2,
  VOTE_OPTION_NOT_SUBMITTED: 0,
};
