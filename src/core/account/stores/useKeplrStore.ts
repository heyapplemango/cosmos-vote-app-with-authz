import { toast } from 'react-toastify';
import { create } from 'zustand';

import { chainIds } from '@/config/config';
import { NeedKeplrInstallError, needKeplrInstallError } from '@/error/errors';
import { getLocalStorageValue, setLocalStorageValue } from '@/util/localStorage';

import type { OfflineAminoSigner, OfflineDirectSigner } from '@keplr-wallet/types';
import type { Keplr, Key } from '@keplr-wallet/types/build/wallet/keplr';

type KeplrState = {
  enabled: boolean;
  walletName: string;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  getSigner: (chainId: string) => Promise<OfflineAminoSigner & OfflineDirectSigner>;
  getKey: (chainId: string) => Promise<Key>;
};

export const getKeplrFromWindow = async (): Promise<Keplr | undefined> => {
  if (window.keplr) {
    return window.keplr;
  }

  if (document.readyState === 'complete') {
    return window.keplr;
  }

  return new Promise(resolve => {
    const documentStateChange = (event: Event) => {
      if (event.target && (event.target as Document).readyState === `complete`) {
        resolve(window.keplr);
        document.removeEventListener('readystatechange', documentStateChange);
      }
    };

    document.addEventListener('readystatechange', documentStateChange);
  });
};

const useKeplrStore = create<KeplrState>(set => {
  return {
    enabled: false,
    walletName: '',
    connectWallet: async () => {
      const keplr = await getKeplrFromWindow();
      if (!keplr) {
        throw new NeedKeplrInstallError();
      }

      try {
        await keplr.enable(chainIds);
        const walletName = (await keplr.getKey(chainIds[0])).name;
        set({ walletName, enabled: true });
        const isAutoConnect = getLocalStorageValue('AUTO_CONNECT_KEPLR');
        if (!isAutoConnect) {
          setLocalStorageValue('AUTO_CONNECT_KEPLR', true);
        }
      } catch (error) {
        set({ enabled: false, walletName: '' });
        setLocalStorageValue('AUTO_CONNECT_KEPLR', false);
        toast.error(`Failed to connect Keplr wallet: ${error}`);
      }
    },
    disconnectWallet: () => {
      set({ enabled: false, walletName: '' });
      setLocalStorageValue('AUTO_CONNECT_KEPLR', false);
    },

    getSigner: async chainId => {
      const keplr = await getKeplrFromWindow();
      if (!keplr) {
        throw needKeplrInstallError;
      }

      return keplr.getOfflineSigner(chainId);
    },
    getKey: async chainId => {
      const keplr = await getKeplrFromWindow();
      if (!keplr) {
        throw needKeplrInstallError;
      }

      return keplr.getKey(chainId);
    },
  };
});

export default useKeplrStore;
