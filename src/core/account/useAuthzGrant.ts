import { useQuery } from '@tanstack/react-query';

import { chainConfigs } from '@/config/config';
import { queryKeys } from '@/core/queryKeys';

import fetchAuthzGrant from './query/fetchAuthzGrant';
import useAccount from './useAccount';
import useChainSelector from './useChainSelector';

const useAuthzGrant = () => {
  const { selectedChainId } = useChainSelector();
  const { address } = useAccount(selectedChainId);

  const {
    data: hasGrant,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.account.authzGrant(
      selectedChainId,
      chainConfigs[selectedChainId].operatorAddress,
      address
    ),
    queryFn: () =>
      fetchAuthzGrant(selectedChainId, chainConfigs[selectedChainId].operatorAddress, address),
    enabled: !!address && !!chainConfigs[selectedChainId].operatorAddress,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  return {
    hasGrant,
    isLoading,
    error,
  };
};

export default useAuthzGrant;
