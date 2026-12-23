import { useEffect, useState } from 'react';
import { getRemaining, type Remaining } from '../lib/format';

export function useCountdown(targetIso: string): Remaining {
  const [remaining, setRemaining] = useState<Remaining>(() => getRemaining(targetIso, Date.now()));

  useEffect(() => {
    setRemaining(getRemaining(targetIso, Date.now()));
    const id = window.setInterval(() => {
      setRemaining(getRemaining(targetIso, Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  return remaining;
}
