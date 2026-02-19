import axios from 'axios';
import { create } from 'zustand';

import type { ChainId } from '@/config/config';

import useEndpointStore from './useEndpointStore';

import type { AxiosRequestConfig, AxiosResponse } from 'axios';

type RestClientStore = {
  request: <T = unknown>(chainId: ChainId, path: string, config?: AxiosRequestConfig) => Promise<T>;
  requestWithFallback: <T = unknown>(
    chainId: ChainId,
    path: string,
    config?: AxiosRequestConfig
  ) => Promise<T>;
};

const getAxiosErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : 'Network error';
  }

  if (error.code === 'ECONNABORTED') {
    return 'Timeout error';
  }

  if (error.code === 'ERR_NETWORK' || error.message.includes('CORS')) {
    return 'CORS or network error';
  }

  return error.message;
};

const useRestClientStore = create<RestClientStore>((_, get) => ({
  request: async <T = unknown>(chainId: ChainId, path: string, config?: AxiosRequestConfig) => {
    return get().requestWithFallback<T>(chainId, path, config);
  },

  requestWithFallback: async <T = unknown>(
    chainId: ChainId,
    path: string,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const { getAllHealthyEndpoints, getHealthyEndpoint, updateEndpointHealth } =
      useEndpointStore.getState();

    const primaryEndpoint = getHealthyEndpoint(chainId, 'rest');
    const allEndpoints = getAllHealthyEndpoints(chainId, 'rest');
    const endpointsToTry = primaryEndpoint
      ? [primaryEndpoint, ...allEndpoints.filter(endpoint => endpoint !== primaryEndpoint)]
      : allEndpoints;

    for (const endpoint of endpointsToTry) {
      try {
        const response: AxiosResponse<T> = await axios({
          url: `${endpoint}${path}`,
          timeout: 5000,
          ...config,
        });

        updateEndpointHealth(chainId, 'rest', endpoint, true);
        return response.data;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          const statusCode = error.response.status;
          const isClientError = statusCode >= 400 && statusCode < 500;
          const shouldKeepEndpointHealthy = isClientError && statusCode !== 429;

          updateEndpointHealth(
            chainId,
            'rest',
            endpoint,
            shouldKeepEndpointHealthy,
            undefined,
            shouldKeepEndpointHealthy ? undefined : `HTTP ${statusCode}`
          );

          if (shouldKeepEndpointHealthy) {
            throw error;
          }

          continue;
        }

        updateEndpointHealth(
          chainId,
          'rest',
          endpoint,
          false,
          undefined,
          getAxiosErrorMessage(error)
        );
      }
    }

    throw new Error(`All REST endpoints failed for chain ${chainId} on path ${path}`);
  },
}));

export default useRestClientStore;
