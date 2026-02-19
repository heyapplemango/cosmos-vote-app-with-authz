import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import useClientStore from '@/core/account/stores/useClientStore';
import shortenString from '@/util/shortenString';

const useAccount = (chainId: ChainId) => {
  const account = useClientStore(state => state.clients[chainId]);
  const chainConfig = chainConfigs[chainId];
  const shortenAddress = shortenString(account.address);

  return {
    client: account.client,
    address: account.address,
    chainConfig,
    shortenAddress,
    chainId,
  };
};

export default useAccount;
