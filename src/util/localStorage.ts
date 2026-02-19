type LocalStorageKey = 'AUTO_CONNECT_KEPLR' | 'AUTO_CONNECT_WALLET_CONNECT';

export const getLocalStorageValue = (key: LocalStorageKey): boolean | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const rawItem = window.localStorage.getItem(key);
  if (!rawItem) {
    return undefined;
  }

  try {
    return JSON.parse(rawItem) as boolean;
  } catch {
    return undefined;
  }
};

export const setLocalStorageValue = (key: LocalStorageKey, value: boolean) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
};
