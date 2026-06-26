"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import RaceScene from "@/three/RaceScene";

export default function CanvasView() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-slate-950/80 rounded-2xl border border-white/5">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-t-neon-blue border-transparent rounded-full animate-spin mx-auto" />
          <span className="text-slate-400 text-sm font-semibold">Initializing 3D Arena...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px] bg-slate-950/40 rounded-2xl border border-white/5 overflow-hidden shadow-inner relative">
      <Canvas
        shadows
        camera={{ position: [0, 8, 14], fov: 45 }}
      >
        <color attach="background" args={["#030014"]} />
        <fog attach="fog" args={["#030014", 15, 35]} />
        <Suspense fallback={null}>
          <RaceScene />
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            maxPolarAngle={Math.PI / 2.05} // prevent going below ground level
            minDistance={5}
            maxDistance={25}
          />
        </Suspense>
      </Canvas>

      {/* Floating control overlay hint */}
      <div className="absolute bottom-3 left-3 bg-slate-950/60 backdrop-blur border border-white/10 px-3 py-1.5 rounded-lg text-[10px] text-slate-400 pointer-events-none select-none z-10">
        🖱️ Left-Click + Drag to Rotate • 🖱️ Right-Click + Drag to Pan • 📜 Scroll to Zoom
      </div>
    </div>
  );
}
