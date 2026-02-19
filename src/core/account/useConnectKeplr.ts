import { useCallback, useEffect } from 'react';
import { toast } from 'react-toastify';

import useChainSelector from '@/core/account/useChainSelector';
import { NeedKeplrInstallError } from '@/error/errors';
import { getLocalStorageValue } from '@/util/localStorage';

import useClientStore from './stores/useClientStore';
import useKeplrStore from './stores/useKeplrStore';

const useConnectKeplr = () => {
  const enabled = useKeplrStore(state => state.enabled);
  const walletName = useKeplrStore(state => state.walletName);
  const connectWallet = useKeplrStore(state => state.connectWallet);
  const disconnectWallet = useKeplrStore(state => state.disconnectWallet);
  const resetClients = useClientStore(state => state.resetClients);
  const initClientByChainId = useClientStore(state => state.initClientByChainId);
  const { selectedChainId } = useChainSelector();

  const connectKeplr = useCallback(async () => {
    try {
      await connectWallet();
      await initClientByChainId(selectedChainId);
    } catch (e) {
      if (e instanceof NeedKeplrInstallError) {
        toast.error(e.message);
      }
    }
  }, [connectWallet, initClientByChainId, selectedChainId]);

  const disconnectKeplr = useCallback(() => {
    disconnectWallet();
    resetClients();
  }, [disconnectWallet, resetClients]);

  const connectWalletAuto = useCallback(() => {
    const isAutoConnect = getLocalStorageValue('AUTO_CONNECT_KEPLR');
    if (isAutoConnect) {
      void connectKeplr();
    }
  }, [connectKeplr]);

  const updateKeplr = useCallback(async () => {
    const isAutoConnect = getLocalStorageValue('AUTO_CONNECT_KEPLR');
    if (isAutoConnect) {
      resetClients();
      await connectKeplr();
    }
  }, [connectKeplr, resetClients]);

  useEffect(() => {
    void connectWalletAuto();
    window.addEventListener('storage', connectWalletAuto);

    return () => {
      window.removeEventListener('storage', connectWalletAuto);
    };
  }, [connectWalletAuto]);

  useEffect(() => {
    window.addEventListener('keplr_keystorechange', updateKeplr);
    return () => {
      window.removeEventListener('keplr_keystorechange', updateKeplr);
    };
  }, [updateKeplr]);

  return { connectKeplr, disconnectKeplr, enabled, walletName };
};

export default useConnectKeplr;
