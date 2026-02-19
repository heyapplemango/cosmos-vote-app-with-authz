import { GasPrice, SigningStargateClient } from '@cosmjs/stargate';
import { create } from 'zustand';

import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useKeplrStore from '@/core/account/stores/useKeplrStore';

import useEndpointStore from './useEndpointStore';

type RpcClientStore = {
  clients: Record<ChainId, SigningStargateClient | null>;
  getClient: (chainId: ChainId) => Promise<SigningStargateClient>;
  createClientWithEndpoint: (chainId: ChainId, rpcUrl: string) => Promise<SigningStargateClient>;
  reconnectWithFallback: (chainId: ChainId) => Promise<SigningStargateClient>;
  clearClient: (chainId: ChainId) => void;
  clearAllClients: () => void;
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Unknown RPC connection error';

const useRpcClientStore = create<RpcClientStore>((set, get) => ({
  clients: {} as Record<ChainId, SigningStargateClient | null>,

  createClientWithEndpoint: async (chainId, rpcUrl) => {
    const signer = await useKeplrStore.getState().getSigner(chainId);
    const chainConfig = chainConfigs[chainId];

    const client = await SigningStargateClient.connectWithSigner(rpcUrl, signer, {
      gasPrice: GasPrice.fromString(`0.025${chainConfig.denom}`),
    });

    set(state => ({
      clients: {
        ...state.clients,
        [chainId]: client,
      },
    }));

    useEndpointStore.getState().updateEndpointHealth(chainId, 'rpc', rpcUrl, true);
    return client;
  },

  getClient: async chainId => {
    const existingClient = get().clients[chainId];
    if (existingClient) {
      try {
        await existingClient.getHeight();
        return existingClient;
      } catch {
        get().clearClient(chainId);
      }
    }

    return get().reconnectWithFallback(chainId);
  },

  reconnectWithFallback: async chainId => {
    const { getAllHealthyEndpoints, getHealthyEndpoint, updateEndpointHealth } =
      useEndpointStore.getState();

    const primaryEndpoint = getHealthyEndpoint(chainId, 'rpc');
    const allEndpoints = getAllHealthyEndpoints(chainId, 'rpc');
    const endpointsToTry = primaryEndpoint
      ? [primaryEndpoint, ...allEndpoints.filter(endpoint => endpoint !== primaryEndpoint)]
      : allEndpoints;

    for (const endpoint of endpointsToTry) {
      try {
        return await get().createClientWithEndpoint(chainId, endpoint);
      } catch (error) {
        updateEndpointHealth(chainId, 'rpc', endpoint, false, undefined, getErrorMessage(error));
      }
    }

    throw new Error(`Failed to create RPC client for ${chainId}: all endpoints failed`);
  },

  clearClient: chainId => {
    set(state => ({
      clients: {
        ...state.clients,
        [chainId]: null,
      },
    }));
  },

  clearAllClients: () => {
    set({ clients: {} as Record<ChainId, SigningStargateClient | null> });
  },
}));

export default useRpcClientStore;
