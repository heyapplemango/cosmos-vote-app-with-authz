import type { ChainId } from '@/config/config';
import useRestClientStore from '@/core/clients/useRestClientStore';

const fetchAuthzGrant = async (
  chainId: ChainId,
  granter: string,
  grantee: string
): Promise<boolean> => {
  const path = `/cosmos/authz/v1beta1/grants?granter=${granter}&grantee=${grantee}`;
  const response = await useRestClientStore
    .getState()
    .request<{ grants: unknown[] }>(chainId, path);
  return response.grants && response.grants.length > 0;
};

export default fetchAuthzGrant;
