import LogoutIcon from '@/components/icons/Logout';
import useConnectKeplr from '@/core/account/useConnectKeplr';

const DisconnectWalletButton = () => {
  const { walletName, disconnectKeplr } = useConnectKeplr();
  return (
    <button
      className="flex flex-row items-center gap-4 rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-normal text-white hover:bg-purple-lite disabled:cursor-not-allowed disabled:opacity-50"
      onClick={disconnectKeplr}
    >
      {walletName}
      <LogoutIcon width={16} height={16} />
    </button>
  );
};

export default DisconnectWalletButton;
