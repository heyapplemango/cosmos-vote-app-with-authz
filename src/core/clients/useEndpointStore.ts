import { create } from 'zustand';

import type { ChainId } from '@/config/config';
import { chainConfigs, chainIds } from '@/config/config';

type EndpointType = 'rpc' | 'rest';

type EndpointHealth = {
  url: string;
  isHealthy: boolean;
  lastChecked: number;
  responseTime?: number;
  error?: string;
};

type ChainEndpoints = {
  rpc: EndpointHealth[];
  rest: EndpointHealth[];
};

type EndpointOverrides = Record<ChainId, { rpc: string | null; rest: string | null }>;

type EndpointStore = {
  endpoints: Record<ChainId, ChainEndpoints>;
  endpointOverrides: EndpointOverrides;
  healthCheckInterval: ReturnType<typeof setInterval> | null;
  isHealthCheckRunning: boolean;

  initializeEndpoints: (chainId: ChainId) => void;
  initializeAllEndpoints: () => void;
  checkRpcHealth: (url: string) => Promise<boolean>;
  checkRestHealth: (url: string) => Promise<boolean>;
  updateEndpointHealth: (
    chainId: ChainId,
    type: EndpointType,
    url: string,
    isHealthy: boolean,
    responseTime?: number,
    error?: string
  ) => void;
  setEndpointOverride: (chainId: ChainId, type: EndpointType, url: string | null) => void;
  getEndpointOverride: (chainId: ChainId, type: EndpointType) => string | null;
  getHealthyEndpoint: (chainId: ChainId, type: EndpointType) => string | null;
  getAllHealthyEndpoints: (chainId: ChainId, type: EndpointType) => string[];
  startHealthCheck: () => void;
  stopHealthCheck: () => void;
  runHealthCheckOnce: () => Promise<void>;
};

const createInitialEndpoints = (chainId: ChainId): ChainEndpoints => {
  const config = chainConfigs[chainId];

  return {
    rpc: config.rpc.map(url => ({ url, isHealthy: true, lastChecked: 0 })),
    rest: config.rest.map(url => ({ url, isHealthy: true, lastChecked: 0 })),
  };
};

const createInitialOverrides = (): EndpointOverrides => {
  return chainIds.reduce((accumulator, chainId) => {
    accumulator[chainId] = { rpc: null, rest: null };
    return accumulator;
  }, {} as EndpointOverrides);
};

const getDefaultEndpoints = (chainId: ChainId, type: EndpointType) => [
  ...chainConfigs[chainId][type],
];

const useEndpointStore = create<EndpointStore>((set, get) => ({
  endpoints: {} as Record<ChainId, ChainEndpoints>,
  endpointOverrides: createInitialOverrides(),
  healthCheckInterval: null,
  isHealthCheckRunning: false,

  initializeEndpoints: chainId => {
    set(state => ({
      endpoints: {
        ...state.endpoints,
        [chainId]: createInitialEndpoints(chainId),
      },
    }));
  },

  initializeAllEndpoints: () => {
    const endpoints = chainIds.reduce(
      (accumulator, chainId) => {
        accumulator[chainId] = createInitialEndpoints(chainId);
        return accumulator;
      },
      {} as Record<ChainId, ChainEndpoints>
    );

    set({ endpoints });
  },

  checkRpcHealth: async url => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'status',
          params: [],
          id: 1,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        return false;
      }

      const data = (await response.json()) as { result?: unknown; error?: unknown };
      return Boolean(data.result) && !data.error;
    } catch {
      return false;
    }
  },

  checkRestHealth: async url => {
    try {
      const response = await fetch(`${url}/cosmos/base/tendermint/v1beta1/node_info`, {
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  },

  updateEndpointHealth: (chainId, type, url, isHealthy, responseTime, error) => {
    set(state => {
      const chainEndpoints = state.endpoints[chainId];
      if (!chainEndpoints) {
        return state;
      }

      const updatedEndpoints = chainEndpoints[type].map(endpoint =>
        endpoint.url === url
          ? {
              ...endpoint,
              isHealthy,
              lastChecked: Date.now(),
              responseTime,
              error: isHealthy ? undefined : error,
            }
          : endpoint
      );

      return {
        endpoints: {
          ...state.endpoints,
          [chainId]: {
            ...chainEndpoints,
            [type]: updatedEndpoints,
          },
        },
      };
    });
  },

  setEndpointOverride: (chainId, type, url) => {
    set(state => ({
      endpointOverrides: {
        ...state.endpointOverrides,
        [chainId]: {
          ...state.endpointOverrides[chainId],
          [type]: url,
        },
      },
    }));
  },

  getEndpointOverride: (chainId, type) => {
    return get().endpointOverrides[chainId][type];
  },

  getHealthyEndpoint: (chainId, type) => {
    const endpointOverride = get().getEndpointOverride(chainId, type);
    if (endpointOverride) {
      return endpointOverride;
    }

    const { endpoints } = get();
    const chainEndpoints = endpoints[chainId];

    if (!chainEndpoints) {
      get().initializeEndpoints(chainId);
      return chainConfigs[chainId][type][0] ?? null;
    }

    const healthyEndpoint = chainEndpoints[type].find(endpoint => endpoint.isHealthy);
    if (healthyEndpoint) {
      return healthyEndpoint.url;
    }

    return chainEndpoints[type][0]?.url ?? null;
  },

  getAllHealthyEndpoints: (chainId, type) => {
    const endpointOverride = get().getEndpointOverride(chainId, type);
    const { endpoints } = get();
    const chainEndpoints = endpoints[chainId];
    const fallbackEndpoints = chainEndpoints
      ? chainEndpoints[type].map(endpoint => endpoint.url)
      : getDefaultEndpoints(chainId, type);

    if (!chainEndpoints) {
      get().initializeEndpoints(chainId);
    }

    const healthyEndpoints = chainEndpoints
      ? chainEndpoints[type].filter(endpoint => endpoint.isHealthy).map(endpoint => endpoint.url)
      : fallbackEndpoints;

    const preferredEndpoints = healthyEndpoints.length > 0 ? healthyEndpoints : fallbackEndpoints;
    if (!endpointOverride) {
      return preferredEndpoints;
    }

    return [
      endpointOverride,
      ...preferredEndpoints.filter(endpoint => endpoint !== endpointOverride),
    ];
  },

  runHealthCheckOnce: async () => {
    const { endpoints, checkRpcHealth, checkRestHealth, updateEndpointHealth } = get();
    const healthCheckTasks: Promise<void>[] = [];

    Object.entries(endpoints).forEach(([chainId, chainEndpoints]) => {
      healthCheckTasks.push(
        (async () => {
          for (const endpoint of chainEndpoints.rpc) {
            const isHealthy = await checkRpcHealth(endpoint.url);
            updateEndpointHealth(chainId as ChainId, 'rpc', endpoint.url, isHealthy);
            if (isHealthy) {
              break;
            }
          }
        })()
      );

      healthCheckTasks.push(
        (async () => {
          for (const endpoint of chainEndpoints.rest) {
            const isHealthy = await checkRestHealth(endpoint.url);
            updateEndpointHealth(chainId as ChainId, 'rest', endpoint.url, isHealthy);
            if (isHealthy) {
              break;
            }
          }
        })()
      );
    });

    await Promise.allSettled(healthCheckTasks);
  },

  startHealthCheck: () => {
    const { isHealthCheckRunning, runHealthCheckOnce } = get();
    if (isHealthCheckRunning) {
      return;
    }

    get().initializeAllEndpoints();
    void runHealthCheckOnce();

    const healthCheckInterval = setInterval(() => {
      void runHealthCheckOnce();
    }, 30000);

    set({
      healthCheckInterval,
      isHealthCheckRunning: true,
    });
  },

  stopHealthCheck: () => {
    const { healthCheckInterval } = get();
    if (healthCheckInterval) {
      clearInterval(healthCheckInterval);
    }

    set({
      healthCheckInterval: null,
      isHealthCheckRunning: false,
    });
  },
}));

export default useEndpointStore;
