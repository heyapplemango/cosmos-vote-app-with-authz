import { create } from 'zustand';

import type { ChainId } from '@/config/config';
import { chainIds } from '@/config/config';

type ChainStore = {
  selectedChain: ChainId;
  setSelectedChain: (chain: ChainId) => void;
};

const useChainStore = create<ChainStore>(set => ({
  selectedChain: chainIds[0],
  setSelectedChain: chain => set({ selectedChain: chain }),
}));

export default useChainStore;
