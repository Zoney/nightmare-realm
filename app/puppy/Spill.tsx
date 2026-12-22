"use client";

import dynamic from "next/dynamic";

export const Spill = dynamic(() => import("./_game/GameComponent"), { ssr: false, loading: () => <div className="spillflate" /> });
