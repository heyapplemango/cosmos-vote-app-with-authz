import { clsx } from 'clsx';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';

import EditIcon from '@/components/icons/Edit';
import RefreshIcon from '@/components/icons/Refresh';
import useChainSelector from '@/core/account/useChainSelector';
import useEndpointStore from '@/core/clients/useEndpointStore';

interface RestInputProps {
  newRest: string;
  setNewRest: (rest: string) => void;
  handleSetRest: () => void;
}

const RestInput = ({ newRest, setNewRest, handleSetRest }: RestInputProps) => {
  return (
    <div className="flex items-center mt-2 w-full absolute">
      <input
        type="text"
        value={newRest}
        onChange={e => setNewRest(e.target.value)}
        className="flex-grow bg-gray-400 text-white text-xs py-1 px-2 rounded-lg mr-2 outline-none placeholder:text-gray-300"
        placeholder="Enter new REST URL"
      />
      <button
        onClick={handleSetRest}
        className="bg-purple-lite text-gray-800 py-1 px-2 rounded-lg text-xs transition-all duration-300 ease-in-out hover:bg-purple hover:text-white"
      >
        Set
      </button>
    </div>
  );
};

interface RestManagerState {
  isEditing: boolean;
  newRestUrl: string;
}

const RestManager = () => {
  const { selectedChainConfig, selectedChainId } = useChainSelector();
  const { getEndpointOverride, getHealthyEndpoint, endpoints, setEndpointOverride } =
    useEndpointStore();
  const [state, setState] = useState<RestManagerState>({
    isEditing: false,
    newRestUrl: '',
  });

  const currentHealthyRest =
    getHealthyEndpoint(selectedChainId, 'rest') || selectedChainConfig.rest[0];
  const endpointOverride = getEndpointOverride(selectedChainId, 'rest');

  const chainEndpoints = endpoints[selectedChainId];
  const currentRestUrl = endpointOverride || currentHealthyRest;
  const isConnected =
    endpointOverride !== null
      ? true
      : (chainEndpoints?.rest.find(endpoint => endpoint.url === currentRestUrl)?.isHealthy ??
        false);

  const handleSetRest = useCallback(() => {
    if (!state.newRestUrl) {
      toast.error('Please enter a REST URL');
      return;
    }

    setEndpointOverride(selectedChainId, 'rest', state.newRestUrl);
    toast.success('REST successfully updated');
    setState(prev => ({ ...prev, isEditing: false }));
  }, [selectedChainId, setEndpointOverride, state.newRestUrl]);

  const resetRest = useCallback(() => {
    setState({ isEditing: false, newRestUrl: '' });
    setEndpointOverride(selectedChainId, 'rest', null);
    toast.success('REST successfully reset');
  }, [selectedChainId, setEndpointOverride]);

  const statusIndicatorColor = isConnected ? 'bg-lime' : 'bg-red-500';

  return (
    <div className="relative">
      <div className="flex items-center gap-2.5 rounded-xl bg-gray-800 px-3 py-2.5 text-base font-normal text-white hover:text-purple-lite transition-all duration-300 ease-in-out">
        <span className="flex justify-start flex-grow">{currentRestUrl}</span>
        <div className={clsx('w-2.5 h-2.5 rounded-full animate-pulse', statusIndicatorColor)} />
        <button
          onClick={() => setState(prev => ({ ...prev, isEditing: !prev.isEditing }))}
          className="transition-transform duration-300 ease-in-out hover:scale-110"
          aria-label="Edit REST URL"
        >
          <EditIcon className="h-4 w-4" />
        </button>
        <button
          onClick={resetRest}
          className="transition-transform duration-300 ease-in-out hover:scale-110 hover:rotate-180"
          aria-label="Reset REST URL"
        >
          <RefreshIcon className="h-4 w-4" />
        </button>
      </div>
      {state.isEditing && (
        <RestInput
          newRest={state.newRestUrl}
          setNewRest={newRestUrl => setState(prev => ({ ...prev, newRestUrl }))}
          handleSetRest={handleSetRest}
        />
      )}
    </div>
  );
};

export default RestManager;
