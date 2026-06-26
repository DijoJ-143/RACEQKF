"use client";

import React from "react";
import Lights from "./Lights";
import Track from "./Track";
import Runner from "./Runner";
import { useRaceStore } from "@/store/raceStore";

export default function RaceScene() {
  const { members } = useRaceStore();

  const laneWidth = 1.6;
  const trackLength = 26;
  
  // Ensure we have at least 3 lanes rendered for nice spacing even if members are 0 or 1.
  const laneCount = Math.max(members.length, 3);

  // Find max score to scale the track progress dynamically
  const maxScore = members.length > 0 ? Math.max(...members.map((m) => m.score)) : 10;

  return (
    <>
      {/* 1. Global Lighting and Shadows */}
      <Lights />

      {/* 2. Race Track Mesh */}
      <Track
        laneCount={laneCount}
        laneWidth={laneWidth}
        trackLength={trackLength}
      />

      {/* 3. Render Runners */}
      {members.map((member) => (
        <Runner
          key={member.id}
          member={member}
          laneWidth={laneWidth}
          totalRunners={members.length}
          maxScore={maxScore}
        />
      ))}

      {/* 4. Cyberpunk Background Decor / Skybox */}
      {/* Giant grid background rings */}
      <group position={[0, -2, -22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[18, 18.2, 32]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.15} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -4]}>
          <ringGeometry args={[22, 22.2, 32]} />
          <meshBasicMaterial color="#d000ff" transparent opacity={0.15} />
        </mesh>
      </group>

      {/* Subtle floor fog particles/clouds simulated as spheres */}
      <group position={[0, -0.4, 0]}>
        {Array.from({ length: 12 }).map((_, i) => {
          const x = (Math.random() - 0.5) * 16;
          const z = (Math.random() - 0.5) * 30 - 5;
          return (
            <mesh key={`dust-${i}`} position={[x, 0, z]}>
              <sphereGeometry args={[Math.random() * 0.4 + 0.1, 8, 8]} />
              <meshBasicMaterial color="#00f0ff" transparent opacity={0.03} />
            </mesh>
          );
        })}
      </group>
    </>
  );
}
