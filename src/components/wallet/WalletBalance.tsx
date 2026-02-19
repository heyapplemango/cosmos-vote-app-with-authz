import useAccount from '@/core/account/useAccount';
import useChainSelector from '@/core/account/useChainSelector';
import { useWalletBalance } from '@/core/account/useWalletBalance';
import { formatDecimal } from '@/util/formatDecimal';

const WalletBalance = () => {
  const { selectedChainId, selectedChainConfig } = useChainSelector();
  const { address } = useAccount(selectedChainId);
  const { data } = useWalletBalance(selectedChainId, address);

  return (
    <div className="flex flex-row items-center gap-4 rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-normal text-white transition-all duration-300 ease-in-out hover:bg-purple-lite">
      <span>{formatDecimal(data.balance)}</span>
      <span>{selectedChainConfig.ticker}</span>
    </div>
  );
};

export default WalletBalance;
