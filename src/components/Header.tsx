import Image from 'next/image';
import Link from 'next/link';

import Wallet from './wallet/Wallet';

const Header = () => {
  return (
    <header className="w-full">
      <div className="w-full flex flex-row justify-between">
        <Link href="/" className="inline-block">
          <Image src="/logo.png" alt="A41 Logo" width={96} height={32} className="cursor-pointer" />
        </Link>
        <Wallet />
      </div>
    </header>
  );
};

export default Header;
