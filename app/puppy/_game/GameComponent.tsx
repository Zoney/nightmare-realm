"use client";

import { useEffect, useRef } from "react";
import { destroyGame, startGame } from "@/lib/game";

export default function GameComponent() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) void startGame(ref.current);
    return destroyGame;
  }, []);
  return <div ref={ref} className="spillflate" />;
}
