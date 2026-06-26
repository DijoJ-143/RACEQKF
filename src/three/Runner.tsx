"use client";

import React, { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Member } from "@/types";

interface RunnerProps {
  member: Member;
  laneWidth: number;
  totalRunners: number;
  maxScore: number;
}

export default function Runner({ member, laneWidth, totalRunners, maxScore }: RunnerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Group>(null);
  const leftEngineRef = useRef<THREE.Mesh>(null);
  const rightEngineRef = useRef<THREE.Mesh>(null);

  // States
  const timeRef = useRef(0);
  const [isSparking, setIsSparking] = useState(false);
  const sparkParticles = useRef<{ pos: [number, number, number]; vel: [number, number, number]; size: number }[]>([]);

  // Generate a distinct, deterministic color based on the member initials
  const getInitialsColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash % 360);
    return `hsl(${h}, 85%, 55%)`;
  };

  const themeColor = getInitialsColor(member.id);
  const threeColor = new THREE.Color(themeColor);

  // Track position calculations
  const startZ = 8;
  const endZ = -18;
  const trackLength = 26;

  // Listen to the Kudos added event to trigger particle sparks
  useEffect(() => {
    const handleKudos = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.id === member.id) {
        setIsSparking(true);
        // Generate sparks
        sparkParticles.current = Array.from({ length: 15 }).map(() => ({
          pos: [0, 0.4, 0],
          vel: [
            (Math.random() - 0.5) * 4,
            Math.random() * 3 + 1,
            (Math.random() - 0.5) * 4,
          ],
          size: Math.random() * 0.12 + 0.05,
        }));
        // Turn off sparks after 1.2s
        setTimeout(() => setIsSparking(false), 1200);
      }
    };

    window.addEventListener("kudos-added", handleKudos);
    return () => window.removeEventListener("kudos-added", handleKudos);
  }, [member.id]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // 1. Calculate Targets
    const targetX = (member.lane - (totalRunners - 1) / 2) * laneWidth;
    const finishScore = Math.max(maxScore, 25);
    const progressRatio = member.score / finishScore;
    const targetZ = startZ - progressRatio * trackLength;

    // 2. Smooth Lerp Motion (spring-like ease out)
    const currentPos = groupRef.current.position;
    const prevX = currentPos.x;
    const prevZ = currentPos.z;

    currentPos.x = THREE.MathUtils.lerp(currentPos.x, targetX, 0.08);
    currentPos.z = THREE.MathUtils.lerp(currentPos.z, targetZ, 0.08);

    // 3. Measure movement velocities
    const velX = currentPos.x - prevX;
    const velZ = currentPos.z - prevZ;
    const speed = Math.sqrt(velX * velX + velZ * velZ) / delta;
    const isMoving = speed > 0.15;

    // 4. Update internal animation time
    timeRef.current += delta * (isMoving ? Math.min(speed * 3.5, 14) : 3);

    // 5. Procedural Running Animation (bobbing, squashing, tilting)
    const bobHeight = Math.sin(timeRef.current) * (isMoving ? 0.08 : 0.02) + 0.35;
    currentPos.y = bobHeight;

    if (meshRef.current) {
      // Tilt forward when running forward
      const targetTiltZ = velZ < -0.002 ? 0.18 : 0;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetTiltZ, 0.1);

      // Tilt sideways when changing lanes
      const targetTiltX = -velX * 1.5;
      meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetTiltX, 0.15);

      // Visual Squash and Stretch
      const squash = 1 + Math.sin(timeRef.current * 2) * (isMoving ? 0.06 : 0.015);
      meshRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    }

    // Engine flames bobbing
    if (leftEngineRef.current && rightEngineRef.current) {
      const flameScale = isMoving ? 1.5 + Math.sin(timeRef.current * 3) * 0.4 : 0.4;
      leftEngineRef.current.scale.set(0.6, flameScale, 0.6);
      rightEngineRef.current.scale.set(0.6, flameScale, 0.6);
    }

    // Update Spark Particles
    if (isSparking && sparkParticles.current.length > 0) {
      sparkParticles.current = sparkParticles.current.map((p) => {
        return {
          pos: [
            p.pos[0] + p.vel[0] * delta,
            p.pos[1] + p.vel[1] * delta,
            p.pos[2] + p.vel[2] * delta,
          ] as [number, number, number],
          vel: [p.vel[0], p.vel[1] - 9.81 * delta, p.vel[2]] as [number, number, number], // gravity
          size: Math.max(0, p.size - delta * 0.05),
        };
      });
    }
  });

  const isFirstRank = member.lane === 0 && member.score > 0;

  return (
    <group ref={groupRef} position={[(member.lane - (totalRunners - 1) / 2) * laneWidth, 0.35, startZ]}>
      {/* 3D Runner Robot */}
      <group ref={meshRef}>
        {/* Head/Body Capsule */}
        <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
          <capsuleGeometry args={[0.22, 0.3, 16, 16]} />
          <meshStandardMaterial color={threeColor} roughness={0.3} metalness={0.7} />
        </mesh>

        {/* Visor / Eyes */}
        <mesh position={[0, 0.52, 0.16]}>
          <boxGeometry args={[0.26, 0.08, 0.08]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={1.8}
            roughness={0.1}
          />
        </mesh>

        {/* Hover thrusters */}
        {/* Left Jet */}
        <group position={[-0.2, 0.15, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.15, 8]} />
            <meshStandardMaterial color="#2d2b55" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh ref={leftEngineRef} position={[0, -0.15, 0]}>
            <coneGeometry args={[0.07, 0.3, 8]} />
            <meshBasicMaterial color="#ff007f" />
          </mesh>
        </group>

        {/* Right Jet */}
        <group position={[0.2, 0.15, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.15, 8]} />
            <meshStandardMaterial color="#2d2b55" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh ref={rightEngineRef} position={[0, -0.15, 0]}>
            <coneGeometry args={[0.07, 0.3, 8]} />
            <meshBasicMaterial color="#ff007f" />
          </mesh>
        </group>
      </group>

      {/* Floating 3D Golden Crown (Winner only) */}
      {isFirstRank && (
        <group position={[0, 1.15, 0]} rotation={[0, timeRef.current * 0.5, 0]}>
          {/* Base Ring */}
          <mesh castShadow>
            <torusGeometry args={[0.18, 0.03, 8, 24]} />
            <meshStandardMaterial color="#eab308" emissive="#ca8a04" emissiveIntensity={0.8} metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Spikes */}
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (i / 5) * Math.PI * 2;
            const x = Math.cos(angle) * 0.18;
            const z = Math.sin(angle) * 0.18;
            return (
              <mesh key={`spike-${i}`} position={[x, 0.08, z]} rotation={[0, -angle, -0.2]}>
                <coneGeometry args={[0.03, 0.1, 4]} />
                <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.1} />
              </mesh>
            );
          })}
          {/* Floating light */}
          <pointLight color="#eab308" intensity={0.5} distance={1.5} />
        </group>
      )}

      {/* HTML Projected Leaderboard Tag (Glassmorphic) */}
      <Html distanceFactor={8} position={[0, 1.4, 0]} center>
        <div className={`px-2.5 py-1.5 rounded-xl text-center select-none whitespace-nowrap transition-all duration-300 shadow-lg flex items-center gap-1.5 border backdrop-blur-md ${
          isFirstRank 
            ? "bg-yellow-950/80 border-yellow-500/50 text-yellow-300 ring-2 ring-yellow-500/20" 
            : "bg-slate-950/80 border-white/10 text-slate-200"
        }`}>
          <span className="font-black text-xs px-1.5 py-0.5 rounded bg-white/10">
            {member.id}
          </span>
          <span className="font-extrabold text-xs">
            {member.score}
          </span>
        </div>
      </Html>

      {/* Add Kudos Spark Particles */}
      {isSparking && (
        <group>
          {sparkParticles.current.map((p, idx) => (
            <mesh key={`spark-${idx}`} position={p.pos}>
              <sphereGeometry args={[p.size, 4, 4]} />
              <meshBasicMaterial color="#00f0ff" transparent opacity={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
