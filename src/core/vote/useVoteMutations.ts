import type { ChainId } from '@/config/config';
import { chainConfigs, ChainType } from '@/config/config';

import useEthermintVote from './useEthermintVote';
import useEVMVote from './useEVMVote';
import useInitiaVote from './useInitiaVote';
import useVote from './useVote';

const useVoteMutations = (chainId: ChainId) => {
  const chainType: ChainType = chainConfigs[chainId].chainType;

  const ethermintVote = useEthermintVote(chainId);
  const evmVote = useEVMVote(chainId);
  const baseVote = useVote(chainId);
  const initiaVote = useInitiaVote(chainId);

  return {
    [ChainType.EthermintAccount]: ethermintVote,
    [ChainType.InjectiveAccount]: evmVote,
    [ChainType.BaseAccount]: baseVote,
    [ChainType.InitiaAccount]: initiaVote,
  }[chainType];
};

export default useVoteMutations;
