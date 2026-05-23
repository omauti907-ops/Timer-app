import { useEffect, useRef, useState } from 'react';

interface FlipDigitProps {
  value: number;
}

export default function FlipDigit({ value }: FlipDigitProps) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const [phase, setPhase] = useState<'idle' | 'fold' | 'unfold'>('idle');
  const nextRef = useRef(value);

  useEffect(() => {
    if (value === current && phase === 'idle') return;
    if (value === nextRef.current && phase !== 'idle') return;

    nextRef.current = value;
    setPrevious(current);
    setPhase('fold');
  }, [value]);

  useEffect(() => {
    if (phase === 'fold') {
      const t = setTimeout(() => {
        setCurrent(nextRef.current);
        setPhase('unfold');
      }, 250);
      return () => clearTimeout(t);
    }
    if (phase === 'unfold') {
      const t = setTimeout(() => setPhase('idle'), 250);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const pad = (n: number) => String(n).padStart(1, '0');
  const cur = pad(current);
  const prev = pad(previous);

  return (
    <div className="flip-digit">
      {/* Static top half - current */}
      <div className="flip-half flip-top">
        <span>{cur}</span>
      </div>
      {/* Static bottom half - current */}
      <div className="flip-half flip-bottom">
        <span>{cur}</span>
      </div>
      {/* Animated fold-down: previous top flipping away */}
      {phase !== 'idle' && (
        <div className={`flip-half flip-top flip-animated ${phase === 'fold' ? 'fold-away' : 'fold-hidden'}`}>
          <span>{prev}</span>
        </div>
      )}
      {/* Animated fold-up: current bottom unfolding in */}
      {phase !== 'idle' && (
        <div className={`flip-half flip-bottom flip-animated ${phase === 'unfold' ? 'unfold-in' : 'unfold-hidden'}`}>
          <span>{cur}</span>
        </div>
      )}
    </div>
  );
}
