"use client";

import React, { useRef } from "react";
import * as THREE from "three";

export default function Lights() {
  const dirLightRef = useRef<THREE.DirectionalLight>(null);

  return (
    <>
      {/* Soft ambient environment light */}
      <ambientLight intensity={0.4} />

      {/* Main directional light representing stadium overhead lighting */}
      <directionalLight
        ref={dirLightRef}
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0005}
      />

      {/* Neon Spotlights to give the premium cyber feel */}
      <spotLight
        position={[-12, 10, 0]}
        angle={0.6}
        penumbra={0.8}
        intensity={2.5}
        color="#00f0ff" // neon blue
        castShadow
        shadow-bias={-0.001}
      />

      <spotLight
        position={[12, 10, -10]}
        angle={0.6}
        penumbra={0.8}
        intensity={2.5}
        color="#d000ff" // neon purple
        castShadow
        shadow-bias={-0.001}
      />

      {/* Subtle blue/purple fill hemisphere light */}
      <hemisphereLight
        args={["#00f0ff", "#d000ff", 0.3]}
        position={[0, 50, 0]}
      />
    </>
  );
}
