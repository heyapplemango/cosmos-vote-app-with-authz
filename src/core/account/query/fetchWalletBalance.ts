import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useRestClientStore from '@/core/clients/useRestClientStore';

export const fetchWalletBalance = async (
  chainId: ChainId,
  address: string
): Promise<{ chainId: ChainId; balance: string }> => {
  const chainConfig = chainConfigs[chainId];
  if (!chainConfig) {
    throw new Error(`Chain configuration not found for chain ID: ${chainId}`);
  }

  const path = `/cosmos/bank/v1beta1/balances/${address}/by_denom?denom=${chainConfig.denom}`;
  const response = await useRestClientStore.getState().request<{ amount: string }>(chainId, path);

  const balance = response.amount;

  return {
    chainId,
    balance,
  };
};
