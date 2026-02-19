import ChainDropdown from './ChainDropdown';
import RestManager from './RestManager';
import RPCManager from './RPCManager';

const ChainController = () => {
  return (
    <div className="w-full flex flex-row justify-between mt-20">
      <ChainDropdown />
      <div className="flex flex-row gap-2">
        <RPCManager />
        <RestManager />
      </div>
    </div>
  );
};

export default ChainController;
