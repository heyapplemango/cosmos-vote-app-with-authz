import { BroadcastTxError } from '@cosmjs/stargate';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import type { ChainId } from '@/config/config';
import useChainSelector from '@/core/account/useChainSelector';
import { KeplrError, RequestRejectedError } from '@/error/errors';

import ErrorToast from './ErrorToast';
import SuccessToast from './SuccessToast';

import type { DeliverTxResponse } from '@cosmjs/stargate';
import type { TxResponse } from '@injectivelabs/sdk-ts';

export type MutationFunction<TData = unknown, TVariables = void> = (
  variables: TVariables
) => Promise<TData>;

interface MutationProps<TVariables, TData> {
  mutationFn: MutationFunction<TData, TVariables>;
  onMutate?: (variables: TVariables) => void;
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
  chainId?: ChainId;
}

function isDeliverTxResponse(data: unknown): data is DeliverTxResponse {
  return (data as DeliverTxResponse).transactionHash !== undefined;
}

function isTxResponse(data: unknown): data is TxResponse {
  return (data as TxResponse).txHash !== undefined;
}

const useMutationWithToast = <TVariables = void, TData = unknown>({
  mutationFn,
  onMutate,
  onSuccess,
  onError,
  chainId,
}: MutationProps<TVariables, TData>) => {
  const { selectedChainId } = useChainSelector();
  const toastChainId = chainId ?? selectedChainId;
  const mutation = useMutation<TData, Error, TVariables>({
    mutationFn,
    onMutate: variables => {
      onMutate?.(variables);
    },
    onSuccess: (data, variables) => {
      onSuccess?.(data, variables);
    },
    onError: (error, variables) => {
      onError?.(error, variables);
    },
  });

  const mutateWithToast: MutationFunction<TData, TVariables> = async variables => {
    return toast.promise(mutation.mutateAsync(variables), {
      pending: `Transaction processing...`,
      success: {
        render({ data }) {
          if (isDeliverTxResponse(data) || isTxResponse(data)) {
            return SuccessToast({
              message: `Transaction successful!`,
              tx: isDeliverTxResponse(data) ? data.transactionHash : data.txHash,
              chainId: toastChainId,
            });
          }
          return 'Transaction successful!';
        },
      },
      error: {
        render({ data }) {
          if (data instanceof BroadcastTxError) {
            return ErrorToast({
              message: `Transaction failed`,
              log: data.cause as string,
            });
          }
          if (data instanceof RequestRejectedError) {
            return ErrorToast({ message: data.message });
          }
          if (data instanceof KeplrError) {
            return ErrorToast({ message: data.message, log: data.error.message });
          }

          const error = data as Error;
          return ErrorToast({ message: error.message });
        },
      },
    });
  };
  return { ...mutation, mutate: mutateWithToast };
};
export default useMutationWithToast;
