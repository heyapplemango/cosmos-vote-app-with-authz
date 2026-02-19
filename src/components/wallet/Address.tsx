import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import CopyIcon from '@/components/icons/Copy';
import useAccount from '@/core/account/useAccount';
import useAuthzGrant from '@/core/account/useAuthzGrant';
import useChainSelector from '@/core/account/useChainSelector';

const Address = () => {
  const { selectedChainId } = useChainSelector();
  const { shortenAddress, address } = useAccount(selectedChainId);
  const [displayAddress, setDisplayAddress] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(true);
  const { hasGrant } = useAuthzGrant();

  useEffect(() => {
    if (!shortenAddress) {
      setDisplayAddress('');
      setIsTransitioning(false);
      return;
    }

    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setDisplayAddress(shortenAddress);
      setIsTransitioning(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [shortenAddress]);

  const handleCopy = async () => {
    if (!address) {
      return;
    }

    try {
      await navigator.clipboard.writeText(address);
      toast.success('Address copied to clipboard');
    } catch {
      toast.error('Failed to copy address. Please try again.');
    }
  };

  return (
    <div className="relative inline-block">
      <button
        className="flex flex-row items-center gap-4 rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-normal text-white transition-all duration-300 ease-in-out hover:bg-purple-lite"
        onClick={handleCopy}
        disabled={!address}
      >
        <span
          className={clsx(
            'transition-all duration-300 ease-in-out',
            isTransitioning
              ? 'translate-y-2 transform opacity-0'
              : 'translate-y-0 transform opacity-100'
          )}
        >
          {displayAddress}
        </span>
        <CopyIcon
          width={16}
          height={16}
          className={clsx(
            'transition-opacity duration-300',
            isTransitioning ? 'opacity-0' : 'opacity-100'
          )}
        />
      </button>

      {hasGrant === false && (
        <div className="fixed left-0 top-0 z-10 w-full bg-red-500 py-2 text-center text-sm text-white">
          No Authz Grant found. Please connect with a wallet that has the required Authz Grant.
        </div>
      )}
    </div>
  );
};

export default Address;
