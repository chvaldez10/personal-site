"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Clock = {
  phase: "Ready" | "Work" | "Paused" | "Complete";
  round: number;
  total: number;
  time: string;
};

const ReadClock = createContext<Clock | null>(null);
export const UpdateOctagonClock = createContext<(clock: Clock | null) => void>(
  () => {},
);

export function OctagonClockProvider({ children }: { children: ReactNode }) {
  const [clock, setClock] = useState<Clock | null>(null);
  return (
    <UpdateOctagonClock.Provider value={setClock}>
      <ReadClock.Provider value={clock}>{children}</ReadClock.Provider>
    </UpdateOctagonClock.Provider>
  );
}

function CornerCountdown() {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      setSeconds(10 - (elapsed % 10));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span role="timer">0:{String(seconds).padStart(2, "0")}</span>;
}

export function OctagonClock() {
  const clock = useContext(ReadClock);
  return (
    <div className="grid justify-items-center gap-1 rounded-xl border border-red-200/30 bg-[#560e19]/95 px-3 py-3 text-center text-red-50 shadow-sm">
      <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-red-100 uppercase">
        {clock ? `Round ${clock.round} / ${clock.total}` : "Corner timer"}
      </p>
      <p className="font-mono text-3xl leading-none font-bold tracking-tight text-[#fff8f4] tabular-nums sm:text-4xl">
        {clock ? clock.time : <CornerCountdown />}
      </p>
      {clock && <output className="text-xs">{clock.phase}</output>}
    </div>
  );
}
