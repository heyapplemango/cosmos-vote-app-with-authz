import { useEffect, useRef, type ReactNode } from 'react';

import useEndpointStore from '@/core/clients/useEndpointStore';

interface HealthCheckProviderProps {
  children: ReactNode;
}

const HealthCheckProvider = ({ children }: HealthCheckProviderProps) => {
  const startHealthCheck = useEndpointStore(state => state.startHealthCheck);
  const stopHealthCheck = useEndpointStore(state => state.stopHealthCheck);
  const isHealthCheckRunning = useEndpointStore(state => state.isHealthCheckRunning);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current && !isHealthCheckRunning) {
      hasStarted.current = true;
      startHealthCheck();
    }

    return () => {
      stopHealthCheck();
    };
  }, [isHealthCheckRunning, startHealthCheck, stopHealthCheck]);

  return <>{children}</>;
};

export default HealthCheckProvider;
