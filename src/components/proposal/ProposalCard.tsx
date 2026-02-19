import { clsx } from 'clsx';
import { useCallback, useEffect, useState, type MouseEvent } from 'react';

import { chainConfigs } from '@/config/config';
import useAccount from '@/core/account/useAccount';
import useChainSelector from '@/core/account/useChainSelector';
import type { VoteOptionType } from '@/core/proposal/type';
import { voteOptionLabelMap } from '@/core/proposal/type';
import type { ProposalWithVote } from '@/core/proposal/useProposals';
import useVoteMutations from '@/core/vote/useVoteMutations';

import { VoteOptionColorMap, VoteOptions, VoteOptionValueMap } from './constants';

interface ProposalCardProps {
  proposal: ProposalWithVote;
}

const ProposalCard = ({ proposal }: ProposalCardProps) => {
  const { id, title, chainId, voteStatus } = proposal;
  const { handleChainSelect } = useChainSelector();
  const { client } = useAccount(chainId);
  const voteMutation = useVoteMutations(chainId);
  const chainConfig = chainConfigs[chainId];

  const submittedOption = voteStatus.option.option;
  const isNotSubmitted = submittedOption === 'VOTE_OPTION_NOT_SUBMITTED';
  const initialVoteOption = isNotSubmitted ? null : submittedOption;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<VoteOptionType | null>(null);

  const isVoteReady =
    Boolean(client) && selectedOption !== null && selectedOption !== initialVoteOption;

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    setSelectedOption(initialVoteOption);
  }, [initialVoteOption, isModalOpen]);

  const closeVoteModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedOption(null);
  }, []);

  const handleOpenVoteModal = useCallback(() => {
    handleChainSelect(chainId);
    setIsModalOpen(true);
  }, [chainId, handleChainSelect]);

  const handleDetailClick = useCallback(() => {
    window.open(`${chainConfig.proposalLink}${id}`, '_blank', 'noopener,noreferrer');
  }, [chainConfig.proposalLink, id]);

  const handleModalClose = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        closeVoteModal();
      }
    },
    [closeVoteModal]
  );

  const handleVoteSubmit = useCallback(() => {
    if (!isVoteReady || !selectedOption) {
      return;
    }

    voteMutation.mutate({ proposalId: id, option: VoteOptionValueMap[selectedOption] });
    closeVoteModal();
  }, [closeVoteModal, id, isVoteReady, selectedOption, voteMutation]);

  return (
    <div
      className={clsx(
        'flex h-36 flex-col justify-between gap-2 rounded-lg border p-4 shadow-md transition-all duration-300',
        isNotSubmitted
          ? 'border-lime bg-transparent'
          : 'border-gray-600 bg-gray-900 hover:bg-gray-800'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-base font-normal text-gray-100">
          [{chainConfig.name}] #{id}
        </span>
        {!isNotSubmitted && (
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-purple-lite px-2 py-0.5 text-xs text-gray-900">
              Voted
            </span>
            <span
              className={clsx(
                VoteOptionColorMap[submittedOption],
                'rounded-full px-2 py-0.5 text-xs text-gray-900'
              )}
            >
              {voteOptionLabelMap[submittedOption]}
            </span>
          </div>
        )}
      </div>
      <span
        className={clsx(
          'truncate text-lg font-normal',
          isNotSubmitted ? 'text-white' : 'text-gray-100'
        )}
        title={title}
      >
        {title}
      </span>
      <div className="flex justify-end gap-3">
        <button
          onClick={handleDetailClick}
          className="rounded-md bg-gray-600 px-3 py-1 text-sm text-white transition-all duration-300 hover:bg-gray-400"
        >
          Details
        </button>
        <button
          onClick={handleOpenVoteModal}
          className="rounded-md bg-purple px-3 py-1 text-sm text-white transition-all duration-300 hover:bg-purple-lite"
        >
          Vote
        </button>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-black bg-opacity-50"
          onClick={handleModalClose}
        >
          <div className="mt-5 flex max-h-[calc(100vh-150px)] w-80 flex-col gap-3 overflow-y-auto rounded-lg bg-gray-800 p-4 shadow-lg">
            <span className="text-md font-medium text-white">
              {chainConfig.name} | Proposal #{id}
            </span>
            {VoteOptions.map(option => (
              <button
                key={option}
                onClick={() => setSelectedOption(option)}
                className={clsx(
                  'w-full rounded-md border border-gray-400 px-4 py-2 text-sm text-white transition-all duration-300',
                  selectedOption === option
                    ? VoteOptionColorMap[option]
                    : 'bg-transparent hover:bg-gray-900'
                )}
              >
                {voteOptionLabelMap[option]}
              </button>
            ))}
            <button
              onClick={handleVoteSubmit}
              disabled={!isVoteReady || voteMutation.isLoading}
              className={clsx(
                'w-full rounded-md px-4 py-2 text-sm text-white transition-all duration-300',
                isVoteReady && !voteMutation.isLoading
                  ? 'bg-purple hover:bg-purple-lite'
                  : 'cursor-not-allowed bg-gray-600'
              )}
            >
              {voteMutation.isLoading ? 'Voting...' : 'Vote'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProposalCard;
