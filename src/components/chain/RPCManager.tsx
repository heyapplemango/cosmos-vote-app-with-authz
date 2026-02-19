import { useState } from 'react';
import { toast } from 'react-toastify';

import EditIcon from '@/components/icons/Edit';
import RefreshIcon from '@/components/icons/Refresh';
import useClientStore from '@/core/account/stores/useClientStore';
import useAccount from '@/core/account/useAccount';
import useChainSelector from '@/core/account/useChainSelector';
import useEndpointStore from '@/core/clients/useEndpointStore';

interface RpcInputProps {
  newRpcUrl: string;
  setNewRpcUrl: (rpc: string) => void;
  handleSetRpc: () => Promise<void>;
}

function RpcInput({ newRpcUrl, setNewRpcUrl, handleSetRpc }: RpcInputProps) {
  return (
    <div className="flex items-center mt-2 w-full absolute">
      <input
        type="text"
        value={newRpcUrl}
        onChange={event => setNewRpcUrl(event.target.value)}
        className="flex-grow bg-gray-400 text-white text-xs py-1 px-2 rounded-lg mr-2 outline-none placeholder:text-gray-300"
        placeholder="Enter new RPC URL"
      />
      <button
        onClick={handleSetRpc}
        className="bg-purple-lite text-gray-800 py-1 px-2 rounded-lg text-xs transition-all duration-300 ease-in-out hover:bg-purple hover:text-white"
      >
        Set
      </button>
    </div>
  );
}

interface RpcManagerState {
  isEditing: boolean;
  newRpcUrl: string;
}

function RPCManager() {
  const { selectedChainConfig, selectedChainId } = useChainSelector();
  const { client } = useAccount(selectedChainId);
  const setClient = useClientStore(state => state.initClientByChainId);
  const { getEndpointOverride, getHealthyEndpoint, endpoints, setEndpointOverride } =
    useEndpointStore();
  const [state, setState] = useState<RpcManagerState>({
    isEditing: false,
    newRpcUrl: '',
  });

  const currentHealthyRpc =
    getHealthyEndpoint(selectedChainId, 'rpc') || selectedChainConfig.rpc[0];
  const endpointOverride = getEndpointOverride(selectedChainId, 'rpc');

  const chainEndpoints = endpoints[selectedChainId];
  const currentRpcUrl = endpointOverride || currentHealthyRpc;
  const isRpcHealthy =
    endpointOverride !== null
      ? true
      : (chainEndpoints?.rpc.find(endpoint => endpoint.url === currentRpcUrl)?.isHealthy ?? false);
  const isClientConnected = Boolean(client) && isRpcHealthy;
  const statusIndicatorColor = isClientConnected ? 'bg-lime' : 'bg-red-500';

  const handleSetRpc = async () => {
    if (!state.newRpcUrl) {
      toast.error('Please enter an RPC URL');
      return;
    }

    try {
      setEndpointOverride(selectedChainId, 'rpc', state.newRpcUrl);
      await setClient(selectedChainId, state.newRpcUrl);
      toast.success('RPC successfully updated');
      setState(prev => ({ ...prev, isEditing: false }));
    } catch (error) {
      setEndpointOverride(selectedChainId, 'rpc', null);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('An unknown error occurred');
      }
    }
  };

  const resetRpc = () => {
    setState(prev => ({ ...prev, newRpcUrl: '' }));
    setEndpointOverride(selectedChainId, 'rpc', null);
    void setClient(selectedChainId);
    toast.success('RPC successfully reset');
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2.5 rounded-xl bg-gray-800 px-3 py-2.5 text-base font-normal text-white hover:text-purple-lite transition-all duration-300 ease-in-out">
        <span className="flex justify-start flex-grow">{currentRpcUrl}</span>
        <div className={`w-2.5 h-2.5 rounded-full ${statusIndicatorColor} animate-pulse`} />
        <button
          onClick={() => setState(prev => ({ ...prev, isEditing: !prev.isEditing }))}
          className="transition-transform duration-300 ease-in-out hover:scale-110"
          aria-label="Edit RPC URL"
        >
          <EditIcon className="h-4 w-4" />
        </button>
        <button
          onClick={resetRpc}
          className="transition-transform duration-300 ease-in-out hover:scale-110 hover:rotate-180"
          aria-label="Reset RPC URL"
        >
          <RefreshIcon className="h-4 w-4" />
        </button>
      </div>
      {state.isEditing && (
        <RpcInput
          newRpcUrl={state.newRpcUrl}
          setNewRpcUrl={newRpcUrl => setState(prev => ({ ...prev, newRpcUrl }))}
          handleSetRpc={handleSetRpc}
        />
      )}
    </div>
  );
}

export default RPCManager;
