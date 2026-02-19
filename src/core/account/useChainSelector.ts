import { useCallback } from 'react';

import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useChainStore from '@/core/account/stores/useChainStore';

const useChainSelector = () => {
  const selectedChainId = useChainStore(state => state.selectedChain);
  const setSelectedChain = useChainStore(state => state.setSelectedChain);
  const selectedChainConfig = chainConfigs[selectedChainId];

  const handleChainSelect = useCallback(
    (chainId: ChainId) => {
      setSelectedChain(chainId);
    },
    [setSelectedChain]
  );

  return { handleChainSelect, selectedChainId, selectedChainConfig };
};
export default useChainSelector;
