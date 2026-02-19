import { create } from 'zustand';

import type { ChainId } from '@/config/config';
import { chainIds } from '@/config/config';
import useRpcClientStore from '@/core/clients/useRpcClientStore';

import useKeplrStore from './useKeplrStore';

import type { SigningStargateClient } from '@cosmjs/stargate';

export type ChainClientState = {
  client: SigningStargateClient | null;
  address: string;
};

type CosmjsClientState = {
  clients: Record<ChainId, ChainClientState>;
  initClientByChainId: (chainId: ChainId, customRpcUrl?: string) => Promise<ChainClientState>;
  getClient: (chainId: ChainId) => Promise<ChainClientState>;
  resetClients: () => void;
};

const createInitialClients = (): Record<ChainId, ChainClientState> => {
  return chainIds.reduce(
    (accumulator, chainId) => {
      accumulator[chainId] = { client: null, address: '' };
      return accumulator;
    },
    {} as Record<ChainId, ChainClientState>
  );
};

const useClientStore = create<CosmjsClientState>((set, get) => ({
  clients: createInitialClients(),

  initClientByChainId: async (chainId, customRpcUrl) => {
    try {
      const client = customRpcUrl
        ? await useRpcClientStore.getState().createClientWithEndpoint(chainId, customRpcUrl)
        : await useRpcClientStore.getState().getClient(chainId);

      const signer = await useKeplrStore.getState().getSigner(chainId);
      const accounts = await signer.getAccounts();
      const address = accounts[0]?.address ?? '';

      set(state => ({
        clients: {
          ...state.clients,
          [chainId]: { client, address },
        },
      }));

      return { client, address };
    } catch {
      throw new Error(`Failed to initialize client for ${chainId}`);
    }
  },

  getClient: async chainId => {
    const chainClient = get().clients[chainId];
    if (chainClient.client) {
      return chainClient;
    }

    return get().initClientByChainId(chainId);
  },

  resetClients: () => {
    set({ clients: createInitialClients() });
    useRpcClientStore.getState().clearAllClients();
  },
}));

export default useClientStore;
