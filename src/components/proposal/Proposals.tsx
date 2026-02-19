import useAllProposals from '@/core/proposal/useProposals';

import ProposalCard from './ProposalCard';

const Proposals = () => {
  const { proposals, isLoading } = useAllProposals();

  return (
    <div className="w-full flex flex-col gap-6">
      <span className="font-medium text-xl text-white">Voting Period Proposals</span>
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between gap-2 p-4 bg-gray-900 rounded-lg shadow-md h-36 animate-pulse"
            >
              <div className="flex flex-row justify-between items-center gap-2">
                <div className="h-4 bg-gray-600 rounded w-24"></div>
                <div className="flex flex-row gap-2 items-center">
                  <div className="h-5 bg-gray-600 rounded-full w-12"></div>
                  <div className="h-5 bg-gray-600 rounded-full w-16"></div>
                </div>
              </div>
              <div className="h-6 bg-gray-600 rounded w-5/6"></div>
              <div className="flex gap-2 justify-end">
                <div className="h-[1.75rem] bg-gray-600 rounded w-16"></div>
                <div className="h-[1.75rem] bg-gray-600 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full">
          {proposals && proposals.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {proposals.map(proposal => (
                <ProposalCard key={`${proposal.chainId}-${proposal.id}`} proposal={proposal} />
              ))}
            </div>
          ) : (
            <div className="text-lg text-gray-100 font-normal">No Proposals Available</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Proposals;
