import useConnectKeplr from '@/core/account/useConnectKeplr';

import Address from './Address';
import ConnectWalletButton from './ConnectWalletButton';
import DisconnectWalletButton from './DisconnectWalletButton';
import WalletBalance from './WalletBalance';

const Wallet = () => {
  const { enabled: isConnected } = useConnectKeplr();
  return (
    <div className="flex flex-row items-center gap-4">
      {isConnected ? (
        <div className="flex flex-row gap-4">
          <WalletBalance />
          <Address />
          <DisconnectWalletButton />
        </div>
      ) : (
        <ConnectWalletButton />
      )}
    </div>
  );
};

export default Wallet;
