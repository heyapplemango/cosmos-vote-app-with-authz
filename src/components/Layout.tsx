import ChainController from './chain/ChainController';
import Header from './Header';

import type { ReactNode } from 'react';

type LayoutProps = {
  children: ReactNode;
};

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full py-16 max-w-[1156px]">
        <Header />
        <ChainController />
        {children}
      </main>
    </div>
  );
};

export default Layout;
