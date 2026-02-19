import Image from 'next/image';
import { useState, useCallback, memo } from 'react';

import DropdownArrow from '@/components/icons/DropdownArrow';
import type { ChainId } from '@/config/config';
import { chainConfigs, chainIds } from '@/config/config';
import useChainSelector from '@/core/account/useChainSelector';

interface ChainButtonProps {
  chainId: ChainId;
  isSelected: boolean;
  onSelect: (chainId: ChainId) => void;
}

const ChainButton = memo(({ chainId, isSelected, onSelect }: ChainButtonProps) => {
  const handleClick = useCallback(() => onSelect(chainId), [chainId, onSelect]);

  return (
    <button
      onClick={handleClick}
      className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-sm font-normal text-white transition-colors 
        ${isSelected ? 'bg-purple-lite' : 'hover:bg-purple-lite'}`}
      aria-selected={isSelected}
      role="option"
    >
      <Image src={chainConfigs[chainId].image} alt="" width={20} height={20} />
      <span className="w-24 flex justify-start">{chainConfigs[chainId].name}</span>
    </button>
  );
});

ChainButton.displayName = 'ChainButton';

function ChainDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { selectedChainConfig, handleChainSelect, selectedChainId } = useChainSelector();

  const toggleDropdown = useCallback(() => setIsOpen(prev => !prev), []);

  const handleChainClick = useCallback(
    (chainId: ChainId) => {
      handleChainSelect(chainId);
      setIsOpen(false);
    },
    [handleChainSelect]
  );

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-2.5 rounded-xl bg-gray-800 px-3 py-2.5 text-base font-normal text-white hover:text-purple-lite transition-all duration-300 ease-in-out"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <Image src={selectedChainConfig.image} alt="" width={24} height={24} />
        <span className="min-w-24 flex justify-start">{selectedChainConfig.name}</span>
        <DropdownArrow
          className={`h-6 w-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {isOpen && (
        <div
          className="absolute mt-2 w-full rounded-xl bg-gray-400 py-2 shadow-lg z-10"
          role="listbox"
        >
          {chainIds.map(chainId => (
            <ChainButton
              key={chainId}
              chainId={chainId}
              isSelected={chainId === selectedChainId}
              onSelect={handleChainClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(ChainDropdown);
