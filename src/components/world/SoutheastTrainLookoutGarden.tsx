import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface SoutheastTrainLookoutGardenProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Menghidupkan sudut paling Tenggara Kota Senja ([78.5, 0, 62.0]) di antara Perumahan Melati Timur & Jalur Rel Selatan:
 * - Gardu Pandang Kereta Senja berlantai kayu jati menghadap jalur KRL Komuter
 * - Pot gantung Anggrek Bulan putih & ungu warga tenggara yang berayun lembut
 * - Tiang Lonceng Kuningan & Papan Pengamat Kereta Sore
 */
export const SoutheastTrainLookoutGarden: React.FC<SoutheastTrainLookoutGardenProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const orchidGroupRef = useRef<THREE.Group>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(78.5, 62.0, 50)) return;
    const t = clock.getElapsedTime();
    if (orchidGroupRef.current) {
      orchidGroupRef.current.rotation.z = Math.sin(t * 1.4) * 0.035;
    }
  });

  return (
    <group position={[78.5, 0, 62.0]}>
      {/* Dek Panggung Kayu Jati 3.6m x 3.2m + Anak Tangga Barat */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.18, 3.2]} />
        <meshStandardMaterial map={textures.woodSlat} color="#6f4d34" roughness={0.8} />
      </mesh>
      <mesh position={[-2.05, 0.045, 0]} receiveShadow>
        <boxGeometry args={[0.6, 0.09, 1.5]} />
        <meshStandardMaterial map={textures.paving} color="#6b7280" roughness={0.88} />
      </mesh>

      {/* 4 Tiang Kayu Penyangga Atap Pelana Gardu Pandang */}
      {[
        [-1.6, -1.4],
        [1.6, -1.4],
        [-1.6, 1.4],
        [1.6, 1.4],
      ].map(([px, pz], idx) => (
        <mesh key={`se-post-${idx}`} position={[px, 1.38, pz]} castShadow>
          <boxGeometry args={[0.14, 2.42, 0.14]} />
          <meshStandardMaterial color="#4a3120" roughness={0.82} />
        </mesh>
      ))}

      {/* Pagar Kayu Rendah Sisi Timur, Utara & Selatan (Terbuka di Barat untuk Pintu Masuk) */}
      <mesh position={[1.62, 0.62, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, 2.9]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.62, -1.42]} castShadow>
        <boxGeometry args={[3.3, 0.08, 0.08]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.62, 1.42]} castShadow>
        <boxGeometry args={[3.3, 0.08, 0.08]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>

      {/* Atap Sirap Teduh Gardu Pandang */}
      <mesh position={[0, 2.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.85, 0.88, 4]} />
        <meshStandardMaterial color="#7c3f2c" roughness={0.78} />
      </mesh>

      {/* Bangku Kayu Panjang Menghadap Timur (Jalur Kereta Senja) */}
      <group position={[-0.55, 0.18, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.07, 2.1]} />
          <meshStandardMaterial map={textures.woodSlat} color="#7c5335" roughness={0.76} />
        </mesh>
        <mesh position={[-0.24, 0.66, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.06, 0.54, 2.08]} />
          <meshStandardMaterial map={textures.woodSlat} color="#5e3e27" roughness={0.8} />
        </mesh>
        {[-0.82, 0.82].map((bz, idx) => (
          <mesh key={`se-bleg-${idx}`} position={[0, 0.18, bz]} castShadow>
            <boxGeometry args={[0.48, 0.36, 0.09]} />
            <meshStandardMaterial color="#3b2618" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* 3 Pot Gantung Anggrek Bulan Putih & Ungu di Tepi Timur Gardu */}
      <group ref={orchidGroupRef} position={[1.55, 2.25, 0]}>
        {[-0.95, 0, 0.95].map((oz, idx) => (
          <group key={`se-orch-${idx}`} position={[0, 0, oz]}>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.36, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.4, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.11, 0.18, 10]} />
              <meshStandardMaterial color="#b45309" roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <dodecahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color="#166534" roughness={0.85} />
            </mesh>
            {/* Kelopak Anggrek Bulan Mekar */}
            <mesh position={[0.12, -0.44, 0.04]}>
              <sphereGeometry args={[0.065, 8, 8]} />
              <meshStandardMaterial color={idx === 1 ? '#f8fafc' : '#e879f9'} roughness={0.55} />
            </mesh>
            <mesh position={[0.09, -0.52, -0.05]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color={idx === 1 ? '#fef08a' : '#f0abfc'} roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Tiang Lonceng Kuningan & Papan Jadwal Pengamat Kereta di Sudut Timur-Utara ([79.7, 0.16, 60.8]) */}
      <group position={[1.2, 0.18, -1.15]}>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 1.16, 8]} />
          <meshStandardMaterial color="#27272a" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.18, 0]} rotation={[0.2, -0.6, 0]} castShadow>
          <boxGeometry args={[0.42, 0.28, 0.03]} />
          <meshStandardMaterial color="#f5ead4" roughness={0.72} />
        </mesh>
        <mesh position={[-0.22, 1.02, 0.08]} castShadow>
          <coneGeometry args={[0.08, 0.13, 12]} />
          <meshStandardMaterial
            color="#eab308"
            emissive="#f59e0b"
            emissiveIntensity={isWarmLit ? 0.5 : 0.15}
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Bohlam Gantung Hangat di Plafon Gardu */}
      <mesh position={[0, 2.34, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial
          color="#fff3c4"
          emissive="#fbbf24"
          emissiveIntensity={isWarmLit ? 3.0 : 0.3}
        />
      </mesh>
      {isWarmLit && settings.graphicsQuality !== 'potato' && (
        <pointLight position={[0, 2.15, 0]} color="#ffd584" intensity={1.75} distance={9.5} decay={1.8} />
      )}
    </group>
  );
};
