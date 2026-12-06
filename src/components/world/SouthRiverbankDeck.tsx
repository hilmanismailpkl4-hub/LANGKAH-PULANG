import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface SouthRiverbankDeckProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Dermaga Bambu & Bangku Senja Bantaran Sungai Selatan ([-39.2, 0, 68.5]):
 * Terletak tenang hanya 18 meter di sebelah barat Rumah Damar (Jl. Melati No. 14),
 * menghadap aliran sungai selatan dan hamparan hijau Lembah Sawah Senja di seberang air.
 */
export const SouthRiverbankDeck: React.FC<SouthRiverbankDeckProps> = ({ timeOfDay, settings }) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const lanternRef = useRef<THREE.Group>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(-39.2, 68.5, 48)) return;
    if (lanternRef.current) {
      const t = clock.getElapsedTime();
      lanternRef.current.rotation.z = Math.sin(t * 1.6) * 0.06;
    }
  });

  return (
    <group position={[-39.2, 0, 68.5]}>
      {/* Jalan Setapak Batu Kali Kecil dari Rumput Perumahan ke Dermaga */}
      {[1.9, 1.35, 0.8].map((sx, idx) => (
        <mesh key={`sr-step-${idx}`} position={[sx, 0.02, (idx % 2 === 0 ? 1 : -1) * 0.14]} receiveShadow>
          <cylinderGeometry args={[0.28, 0.31, 0.04, 10]} />
          <meshStandardMaterial color="#8b857c" roughness={0.92} />
        </mesh>
      ))}

      {/* Dek Papan Kayu Ulin Menjorok ke Tepi Air Sungai Selatan */}
      <mesh position={[-0.75, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.12, 3.4]} />
        <meshStandardMaterial map={textures.woodSlat} color="#6f4d35" roughness={0.85} />
      </mesh>
      {/* 4 Tiang Pancang Bambu Tebal Penyangga Dek */}
      {[
        [-1.85, -1.5],
        [-1.85, 1.5],
        [0.35, -1.5],
        [0.35, 1.5],
      ].map(([px, pz], idx) => (
        <mesh key={`sr-post-${idx}`} position={[px, 0.42, pz]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 1.15, 10]} />
          <meshStandardMaterial color="#8d734b" roughness={0.82} />
        </mesh>
      ))}
      {/* Pagar Tali Rami & Palang Bambu Utara-Selatan */}
      {[-1.5, 1.5].map((rz, idx) => (
        <mesh key={`sr-rail-${idx}`} position={[-0.75, 0.86, rz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 2.25, 8]} />
          <meshStandardMaterial color="#a68a5b" roughness={0.8} />
        </mesh>
      ))}

      {/* Tiang Lengkung Bambu & Lentera Anyaman Hangat */}
      <group position={[-1.78, 0, -1.42]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.068, 2.3, 10]} />
          <meshStandardMaterial color="#7d6440" roughness={0.82} />
        </mesh>
        <mesh position={[-0.22, 2.32, 0]} rotation={[0, 0, 0.45]}>
          <cylinderGeometry args={[0.035, 0.045, 0.58, 8]} />
          <meshStandardMaterial color="#8d734b" roughness={0.82} />
        </mesh>
        <group ref={lanternRef} position={[-0.42, 2.15, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.14, 0.11, 0.28, 10]} />
            <meshStandardMaterial
              color={isWarmLit ? '#fde68a' : '#e7d8be'}
              emissive="#f59e0b"
              emissiveIntensity={isWarmLit ? 1.35 : 0.08}
              roughness={0.6}
            />
          </mesh>
          {isWarmLit && settings.cinematicGlow && (
            <sprite position={[0, -0.15, 0]} scale={[1.65, 1.65, 1]}>
              <spriteMaterial
                map={textures.glowSprite}
                color="#fbbf24"
                transparent
                opacity={0.62}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          )}
          {isWarmLit && !settings.graphicsQuality.startsWith('pot') && (
            <pointLight position={[0, -0.2, 0]} color="#ffb85c" intensity={1.15} distance={9.5} decay={2} />
          )}
        </group>
      </group>

      {/* Bangku Kayu Jati Menghadap Barat (Ke Arah Sungai & Lembah Sawah Senja) */}
      <group position={[-0.35, 0.15, 0.35]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.07, 1.68]} />
          <meshStandardMaterial color="#5c3d28" roughness={0.8} />
        </mesh>
        <mesh position={[0.22, 0.56, 0]} rotation={[0, 0, -0.14]} castShadow>
          <boxGeometry args={[0.06, 0.52, 1.68]} />
          <meshStandardMaterial color="#523522" roughness={0.82} />
        </mesh>
        {[-0.68, 0.68].map((lz, li) => (
          <mesh key={`sr-leg-${li}`} position={[0, 0.14, lz]}>
            <boxGeometry args={[0.46, 0.28, 0.08]} />
            <meshStandardMaterial color="#3b2618" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Keranjang Anyaman Bambu Berisi Lentera Teratai Kertas Siap Dihanyutkan */}
      <group position={[-1.48, 0.15, -0.82]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.21, 0.24, 12]} />
          <meshStandardMaterial color="#b0895a" roughness={0.88} />
        </mesh>
        <mesh position={[-0.04, 0.26, 0.03]}>
          <coneGeometry args={[0.11, 0.14, 6]} />
          <meshStandardMaterial
            color="#fda4af"
            emissive="#fb7185"
            emissiveIntensity={isWarmLit ? 0.55 : 0.15}
            roughness={0.6}
          />
        </mesh>
        <mesh position={[0.07, 0.25, -0.05]}>
          <coneGeometry args={[0.1, 0.13, 6]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#facc15"
            emissiveIntensity={isWarmLit ? 0.55 : 0.15}
            roughness={0.6}
          />
        </mesh>
      </group>
    </group>
  );
};
