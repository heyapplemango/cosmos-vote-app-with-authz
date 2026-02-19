import useConnectKeplr from '@/core/account/useConnectKeplr';

const ConnectWalletButton = () => {
  const { connectKeplr } = useConnectKeplr();
  return (
    <button
      className="rounded-xl bg-purple px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-lite disabled:opacity-50 disabled:cursor-not-allowed"
      onClick={connectKeplr}
    >
      Connect Wallet
    </button>
  );
};

export default ConnectWalletButton;
