"use client";

import dynamic from "next/dynamic";

const Snowfall = dynamic(() => import("../gala/Snowfall").then((module) => module.Snowfall), { ssr: false });

export function GalaSnow() {
  return <Snowfall className="absolute inset-0 h-full w-full" />;
}
