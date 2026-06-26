"use client";

import React from "react";
import * as THREE from "three";

interface TrackProps {
  laneCount: number;
  laneWidth: number;
  trackLength: number;
}

export default function Track({ laneCount, laneWidth, trackLength }: TrackProps) {
  const totalWidth = laneCount * laneWidth;
  const startZ = 8;
  const endZ = startZ - trackLength;

  // Generate lane separation lines
  const lines = [];
  for (let i = 0; i <= laneCount; i++) {
    const x = (i - laneCount / 2) * laneWidth;
    lines.push(x);
  }

  return (
    <group>
      {/* 1. Track Ground Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, startZ - trackLength / 2]} receiveShadow>
        <planeGeometry args={[totalWidth + 4, trackLength + 6]} />
        <meshStandardMaterial
          color="#0b081e"
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Grid overlay for details */}
      <gridHelper
        args={[30, 30, "#00f0ff", "#130f35"]}
        position={[0, 0.005, startZ - trackLength / 2]}
      />

      {/* 2. Lane Dividers (Neon Lines) */}
      {lines.map((x, idx) => {
        const isEdge = idx === 0 || idx === laneCount;
        return (
          <mesh
            key={`divider-${idx}`}
            position={[x, 0.01, startZ - trackLength / 2]}
            rotation={[0, 0, 0]}
          >
            <boxGeometry args={[0.04, 0.02, trackLength]} />
            <meshStandardMaterial
              color={isEdge ? "#d000ff" : "#00f0ff"}
              emissive={isEdge ? "#d000ff" : "#00f0ff"}
              emissiveIntensity={isEdge ? 1.5 : 0.8}
            />
          </mesh>
        );
      })}

      {/* 3. Start Line */}
      <mesh position={[0, 0.02, startZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[totalWidth, 0.4]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>

      {/* 4. Glowing Finish Line */}
      <mesh position={[0, 0.02, endZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[totalWidth, 0.6]} />
        <meshStandardMaterial
          color="#ff007f"
          emissive="#ff007f"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>

      {/* 5. Finish Line Arches / Poles */}
      {/* Left Pole */}
      <group position={[-(totalWidth / 2 + 1), 0, endZ]}>
        <mesh position={[0, 2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.15, 4, 16]} />
          <meshStandardMaterial color="#2d2b55" roughness={0.5} metalness={0.7} />
        </mesh>
        {/* Checkered pattern bands */}
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
          <meshStandardMaterial color="#ff007f" emissive="#ff007f" emissiveIntensity={1} />
        </mesh>
      </group>

      {/* Right Pole */}
      <group position={[totalWidth / 2 + 1, 0, endZ]}>
        <mesh position={[0, 2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.15, 4, 16]} />
          <meshStandardMaterial color="#2d2b55" roughness={0.5} metalness={0.7} />
        </mesh>
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
          <meshStandardMaterial color="#ff007f" emissive="#ff007f" emissiveIntensity={1} />
        </mesh>
      </group>

      {/* Finish Banner overhead */}
      <mesh position={[0, 4, endZ]}>
        <boxGeometry args={[totalWidth + 2.2, 0.5, 0.1]} />
        <meshStandardMaterial color="#0b081e" roughness={0.5} />
      </mesh>
      {/* Glowing banner text light */}
      <mesh position={[0, 4, endZ + 0.06]}>
        <planeGeometry args={[totalWidth + 1.8, 0.35]} />
        <meshStandardMaterial
          color="#ff007f"
          emissive="#ff007f"
          emissiveIntensity={2.5}
        />
      </mesh>

      {/* Stadium Side Decor Arches */}
      {[-12, -4, 4].map((zOffset) => (
        <group key={`arch-${zOffset}`}>
          {/* Left Arch */}
          <mesh position={[-5, 2.5, zOffset]} rotation={[0, 0, -Math.PI / 12]}>
            <boxGeometry args={[0.2, 5, 0.2]} />
            <meshStandardMaterial color="#1a183a" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Right Arch */}
          <mesh position={[5, 2.5, zOffset]} rotation={[0, 0, Math.PI / 12]}>
            <boxGeometry args={[0.2, 5, 0.2]} />
            <meshStandardMaterial color="#1a183a" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Connecting top beam */}
          <mesh position={[0, 4.9, zOffset]}>
            <boxGeometry args={[9.8, 0.15, 0.2]} />
            <meshStandardMaterial color="#1a183a" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
