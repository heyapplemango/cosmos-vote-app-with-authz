import { useQuery } from '@tanstack/react-query';
import BigNumber from 'big.js';

import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import { queryKeys } from '@/core/queryKeys';

import { fetchWalletBalance } from './query/fetchWalletBalance';

export const useWalletBalance = (chainId: ChainId, address: string) => {
  return useQuery({
    queryKey: queryKeys.account.walletBalance(chainId, address),
    queryFn: async () => {
      const data = await fetchWalletBalance(chainId, address);
      const balanceWithExponent = data.balance;
      const exponent = chainConfigs[chainId].decimal;
      const balanceWithoutExponent = BigNumber(balanceWithExponent)
        .div(BigNumber(10).pow(exponent))
        .toString();

      return {
        balanceWithExponent,
        balance: balanceWithoutExponent,
      };
    },
    initialData: {
      balanceWithExponent: '0',
      balance: '0',
    },
    enabled: !!address,
  });
};
