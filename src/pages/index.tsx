import Proposals from '@/components/proposal/Proposals';

export default function Home() {
  return (
    <div className="flex flex-col items-center w-full gap-3 py-12">
      <div className="flex flex-col items-center w-full gap-10">
        <Proposals />
      </div>
    </div>
  );
}
