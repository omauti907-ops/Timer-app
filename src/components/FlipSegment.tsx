import FlipDigit from './FlipDigit';

interface FlipSegmentProps {
  value: number;
  max?: number;
}

export default function FlipSegment({ value }: FlipSegmentProps) {
  const tens = Math.floor(value / 10) % 10;
  const ones = value % 10;

  return (
    <div className="flex gap-1">
      <FlipDigit value={tens} />
      <FlipDigit value={ones} />
    </div>
  );
}
