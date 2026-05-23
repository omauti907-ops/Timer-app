import { useEffect, useState } from 'react';
import FlipSegment from './FlipSegment';

interface FlipClockProps {
  use24hr: boolean;
}

export default function FlipClock({ use24hr }: FlipClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  let hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const isPM = hours >= 12;

  if (!use24hr) {
    hours = hours % 12 || 12;
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <FlipSegment value={hours} />
        <Colon />
        <FlipSegment value={minutes} />
        <Colon />
        <FlipSegment value={seconds} />
        {!use24hr && (
          <div className="flex flex-col justify-end ml-2 mb-1">
            <span className="text-white/60 text-sm font-light tracking-widest">
              {isPM ? 'PM' : 'AM'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Colon() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setVisible(v => !v), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-2 mb-1">
      <div className={`w-2 h-2 rounded-full bg-white transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-20'}`} />
      <div className={`w-2 h-2 rounded-full bg-white transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-20'}`} />
    </div>
  );
}
