import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface EastGazeboAndBougainvilleaNookProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Menghidupkan dua sudut hijau yang sebelumnya kosong di ujung berlawanan peta:
 * 1. Pendopo Serambi & Pancuran Bambu Timur Mushola Al-Ikhlas ([44.5, 0, 74.2]) — Perumahan Melati Timur
 * 2. Pergola Bunga Bougenville & Sudut Puisi Barat Daya Taman Kota ([-88.5, 0, 29.5])
 */
export const EastGazeboAndBougainvilleaNook: React.FC<EastGazeboAndBougainvilleaNookProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const waterRippleRef = useRef<THREE.Mesh>(null);
  const blossomRef = useRef<THREE.Group>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!shouldSkipPerfFrame(44.5, 74.2, 48) && waterRippleRef.current) {
      const s = 0.85 + Math.sin(t * 3.4) * 0.14;
      waterRippleRef.current.scale.set(s, 1, s);
    }
    if (!shouldSkipPerfFrame(-88.5, 29.5, 50) && blossomRef.current) {
      blossomRef.current.rotation.z = Math.sin(t * 1.3) * 0.025;
    }
  });

  return (
    <group>
      {/* ==================================================================== */}
      {/* 1. PENDOPO SERAMBI & PANCURAN BAMBU TIMUR MELATI ([44.5, 0, 74.2])   */}
      {/* ==================================================================== */}
      <group position={[44.5, 0, 74.2]}>
        {/* Lantai Kayu & Umpak Batu Pendopo 3.4m x 3.2m */}
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.16, 3.2]} />
          <meshStandardMaterial map={textures.woodSlat} color="#6c4b33" roughness={0.82} />
        </mesh>

        {/* 4 Tiang Kayu Jati Penyangga Atap Joglo Mini */}
        {[
          [-1.45, -1.35],
          [1.45, -1.35],
          [-1.45, 1.35],
          [1.45, 1.35],
        ].map(([px, pz], idx) => (
          <mesh key={`eg-post-${idx}`} position={[px, 1.32, pz]} castShadow>
            <boxGeometry args={[0.14, 2.35, 0.14]} />
            <meshStandardMaterial color="#4e3422" roughness={0.8} />
          </mesh>
        ))}

        {/* Atap Limasan Genteng Terakota Teduh */}
        <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.75, 0.95, 4]} />
          <meshStandardMaterial map={textures.roofTile} color="#8f4a32" roughness={0.85} />
        </mesh>

        {/* Lampu Gantung Serambi Hangat */}
        <mesh position={[0, 2.28, 0]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial
            color={isWarmLit ? '#fef08a' : '#e5dec9'}
            emissive="#f59e0b"
            emissiveIntensity={isWarmLit ? 1.4 : 0.06}
          />
        </mesh>
        {isWarmLit && settings.cinematicGlow && (
          <sprite position={[0, 2.24, 0]} scale={[1.8, 1.8, 1]}>
            <spriteMaterial
              map={textures.glowSprite}
              color="#fbbf24"
              transparent
              opacity={0.58}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        )}

        {/* Bangku Panjang Kayu Menghadap Utara (Ke Arah Mushola & Kompleks Melati) */}
        <group position={[0, 0.17, 0.65]}>
          <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.07, 0.52]} />
            <meshStandardMaterial color="#5b3c26" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.54, 0.23]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[1.85, 0.48, 0.06]} />
            <meshStandardMaterial color="#4d321f" roughness={0.8} />
          </mesh>
        </group>

        {/* Kolam Batu Kecil & Pancuran Bambu di Sisi Timur Pendopo */}
        <group position={[2.25, 0, -0.3]}>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.68, 0.74, 0.36, 14]} />
            <meshStandardMaterial color="#6b7280" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.58, 14]} />
            <meshStandardMaterial color="#1f5f78" roughness={0.25} metalness={0.15} />
          </mesh>
          <mesh ref={waterRippleRef} position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.22, 14]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.55} />
          </mesh>
          {/* Pipa Bambu Pancuran */}
          <mesh position={[0.35, 0.56, 0]} rotation={[0, 0, 0.55]} castShadow>
            <cylinderGeometry args={[0.045, 0.05, 0.72, 8]} />
            <meshStandardMaterial color="#84a955" roughness={0.76} />
          </mesh>
        </group>
      </group>

      {/* ==================================================================== */}
      {/* 2. PERGOLA BOUGENVILLE & SUDUT PUISI BARAT DAYA TAMAN ([-88.5,0,29.5]) */}
      {/* ==================================================================== */}
      <group position={[-88.5, 0, 29.5]}>
        {/* Lantai Batu Alam Bundar */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[2.45, 2.55, 0.06, 18]} />
          <meshStandardMaterial map={textures.paving} color="#b9afa1" roughness={0.88} />
        </mesh>

        {/* 4 Tiang Pergola Kayu Putih-Krem & Kisi Atap */}
        {[
          [-1.4, -1.25],
          [1.4, -1.25],
          [-1.4, 1.25],
          [1.4, 1.25],
        ].map(([px, pz], idx) => (
          <mesh key={`bg-post-${idx}`} position={[px, 1.28, pz]} castShadow>
            <boxGeometry args={[0.13, 2.5, 0.13]} />
            <meshStandardMaterial color="#dfd5c5" roughness={0.78} />
          </mesh>
        ))}
        {[-1.0, -0.5, 0, 0.5, 1.0].map((rz, idx) => (
          <mesh key={`bg-slat-${idx}`} position={[0, 2.55, rz]} castShadow>
            <boxGeometry args={[3.25, 0.07, 0.11]} />
            <meshStandardMaterial color="#d5c8b4" roughness={0.8} />
          </mesh>
        ))}

        {/* Rimbun Bunga Kertas Bougenville Magenta & Jingga di Atas Pergola */}
        <group ref={blossomRef} position={[0, 2.66, 0]}>
          {[
            [-1.1, 0.05, -0.7, '#db2777', 0.52],
            [-0.35, 0.12, -0.9, '#ec4899', 0.48],
            [0.55, 0.08, -0.65, '#f43f5e', 0.5],
            [1.15, 0.04, 0.25, '#db2777', 0.46],
            [0.3, 0.14, 0.75, '#fb7185', 0.52],
            [-0.75, 0.09, 0.65, '#ec4899', 0.48],
            [0.0, 0.18, 0.0, '#2f6f3e', 0.62],
          ].map(([bx, by, bz, col, rad], idx) => (
            <mesh key={`bg-fl-${idx}`} position={[bx as number, by as number, bz as number]} castShadow>
              <dodecahedronGeometry args={[rad as number, 0]} />
              <meshStandardMaterial color={col as string} roughness={0.78} />
            </mesh>
          ))}
        </group>

        {/* Lampu Taman Kecil Hangat di Tiang Pergola */}
        <mesh position={[1.32, 2.15, -1.18]}>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial
            color={isWarmLit ? '#fde68a' : '#e7e0d2'}
            emissive="#f59e0b"
            emissiveIntensity={isWarmLit ? 1.3 : 0.05}
          />
        </mesh>

        {/* Bangku Taman Kayu Menghadap Timur-Utara (Ke Arah Taman & Sungai) */}
        <group position={[-0.35, 0.06, 0.2]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.72, 0.07, 0.52]} />
            <meshStandardMaterial color="#6e4b32" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.62, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[1.72, 0.48, 0.06]} />
            <meshStandardMaterial color="#5b3d28" roughness={0.82} />
          </mesh>
        </group>

        {/* Pedestal Kayu Plakat Puisi Taman Senja */}
        <group position={[1.05, 0.06, -0.55]} rotation={[0, -0.5, 0]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.07, 0.96, 8]} />
            <meshStandardMaterial color="#4b3525" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.98, 0]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.46, 0.04, 0.34]} />
            <meshStandardMaterial color="#f5ebd6" roughness={0.68} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

