import type { ChainId } from '@/config/config';
import { chainConfigs } from '@/config/config';
import shortenString from '@/util/shortenString';

interface SuccessToastProps {
  message: string;
  chainId: ChainId;
  tx: string;
}

const SuccessToast = ({ message, tx, chainId }: SuccessToastProps) => {
  const scanner = `${chainConfigs[chainId].scanner}${tx}`;
  return (
    <div className="flex flex-col gap-0.5">
      {message}
      <button
        className="underline"
        onClick={() => window.open(scanner, '_blank', 'noopener,noreferrer')}
      >
        {shortenString(tx)}
      </button>
    </div>
  );
};
export default SuccessToast;
