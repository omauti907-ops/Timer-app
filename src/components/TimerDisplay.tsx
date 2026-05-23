import FlipSegment from './FlipSegment';

interface TimerDisplayProps {
  totalSeconds: number;
}

export default function TimerDisplay({ totalSeconds }: TimerDisplayProps) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  return (
    <div className="flex items-center gap-3">
      <FlipSegment value={h} />
      <StaticColon />
      <FlipSegment value={m} />
      <StaticColon />
      <FlipSegment value={s} />
    </div>
  );
}

function StaticColon() {
  return (
    <div className="flex flex-col gap-2 mb-1">
      <div className="w-2 h-2 rounded-full bg-white opacity-60" />
      <div className="w-2 h-2 rounded-full bg-white opacity-60" />
    </div>
  );
}
