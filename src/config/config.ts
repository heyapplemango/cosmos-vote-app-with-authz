import rawChainConfigs from './chains.json';

export enum ChainType {
  BaseAccount = 'BaseAccount',
  InjectiveAccount = 'InjectiveAccount',
  EthermintAccount = 'EthermintAccount',
  InitiaAccount = 'InitiaAccount',
}

export type ChainConfig = {
  name: string;
  denom: string;
  decimal: number;
  rpc: readonly string[];
  rest: readonly string[];
  image: string;
  ticker: string;
  validatorAddress: string;
  operatorAddress: string;
  scanner: string;
  proposalLink: string;
  chainType: ChainType;
  binName?: string;
  fees?: string;
};

const chainTypeSet = new Set(Object.values(ChainType));

const isStringArray = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
};

const isOptionalString = (value: unknown): value is string | undefined => {
  return value === undefined || typeof value === 'string';
};

const isChainConfig = (value: unknown): value is ChainConfig => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const config = value as Partial<ChainConfig>;

  return (
    typeof config.name === 'string' &&
    typeof config.denom === 'string' &&
    typeof config.decimal === 'number' &&
    typeof config.image === 'string' &&
    typeof config.ticker === 'string' &&
    typeof config.validatorAddress === 'string' &&
    typeof config.operatorAddress === 'string' &&
    typeof config.scanner === 'string' &&
    typeof config.proposalLink === 'string' &&
    isStringArray(config.rpc) &&
    isStringArray(config.rest) &&
    config.rpc.length > 0 &&
    config.rest.length > 0 &&
    chainTypeSet.has(config.chainType as ChainType) &&
    isOptionalString(config.binName) &&
    isOptionalString(config.fees)
  );
};

const validateChainConfigs = (configs: Record<string, unknown>): Record<string, ChainConfig> => {
  return Object.entries(configs).reduce(
    (accumulator, [chainId, chainConfig]) => {
      if (!isChainConfig(chainConfig)) {
        throw new Error(`Invalid chain configuration for chain ID: ${chainId}`);
      }

      accumulator[chainId] = chainConfig;
      return accumulator;
    },
    {} as Record<string, ChainConfig>
  );
};

export const chainConfigs = validateChainConfigs(rawChainConfigs as Record<string, unknown>) as {
  [K in keyof typeof rawChainConfigs]: ChainConfig;
};

export type ChainId = keyof typeof chainConfigs;
export const chainIds = Object.keys(chainConfigs) as ChainId[];
