import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface NorthwestWindChimeGazeboProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

const PEBBLE_COLORS = ['#94a3b8', '#cbd5e1', '#d97706', '#64748b', '#e2e8f0', '#b45309'];

/**
 * Menghidupkan sudut paling Barat Laut Kota Senja ([-100.5, 0, -54.5]) di punggung bukit cemara utara Danau Senja:
 * - Pendopo Angin Danau berlantai kayu jati menghadap tenggara ke seluruh bentang Danau Senja & Rimba Bambu
 * - Lonceng Angin Bambu Wulung 7 tabung pentatonik yang berayun merdu tertiup semilir danau
 * - Jalur Batu Refleksi Kaki Taman Kota khas taman sehat warga Nusantara + sepasang pohon cemara teduh
 */
export const NorthwestWindChimeGazebo: React.FC<NorthwestWindChimeGazeboProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const chimeGroupRef = useRef<THREE.Group>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  const pebbles = useMemo(() => {
    const list: { x: number; z: number; r: number; color: string }[] = [];
    for (let ix = 0; ix < 11; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        list.push({
          x: -2.0 + ix * 0.4,
          z: -0.34 + iz * 0.34 + ((ix % 2) * 0.06),
          r: 0.085 + ((ix + iz) % 3) * 0.018,
          color: PEBBLE_COLORS[(ix * 3 + iz) % PEBBLE_COLORS.length],
        });
      }
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(-100.5, -54.5, 52)) return;
    const t = clock.getElapsedTime();
    if (chimeGroupRef.current) {
      const boost = playerRuntime.windChimeTimer > 0 ? 0.16 : 0.045;
      const speed = playerRuntime.windChimeTimer > 0 ? 9.5 : 1.9;
      chimeGroupRef.current.rotation.z = Math.sin(t * speed) * boost;
      chimeGroupRef.current.rotation.x = Math.cos(t * (speed * 0.8)) * (boost * 0.65);
    }
  });

  return (
    <group position={[-100.5, 0, -54.5]}>
      {/* Jalur Batu Refleksi Kaki Taman Kota di Sisi Tenggara Pendopo ([-97.5, 0, -52.6]) */}
      <group position={[3.0, 0, 1.9]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[4.5, 0.04, 1.18]} />
          <meshStandardMaterial map={textures.paving} color="#475569" roughness={0.9} />
        </mesh>
        {[-0.61, 0.61].map((bz, idx) => (
          <mesh key={`nwg-edge-${idx}`} position={[0, 0.045, bz]} castShadow>
            <boxGeometry args={[4.56, 0.09, 0.08]} />
            <meshStandardMaterial color="#5c3d28" roughness={0.82} />
          </mesh>
        ))}
        {pebbles.map((p, idx) => (
          <mesh key={`nwg-peb-${idx}`} position={[p.x, 0.052, p.z]} scale={[1, 0.45, 0.85]}>
            <sphereGeometry args={[p.r, 7, 6]} />
            <meshStandardMaterial color={p.color} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Dek Panggung Kayu Jati Pendopo 3.4m x 3.4m + Tangga Masuk Timur & Selatan */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.18, 3.4]} />
        <meshStandardMaterial map={textures.woodSlat} color="#6b4a31" roughness={0.8} />
      </mesh>
      <mesh position={[1.92, 0.045, 0.4]} receiveShadow>
        <boxGeometry args={[0.52, 0.09, 1.4]} />
        <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.88} />
      </mesh>
      <mesh position={[0.4, 0.045, 1.92]} receiveShadow>
        <boxGeometry args={[1.4, 0.09, 0.52]} />
        <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.88} />
      </mesh>

      {/* 4 Tiang Kayu Ukir Pendopo */}
      {[
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ].map(([px, pz], idx) => (
        <mesh key={`nwg-post-${idx}`} position={[px, 1.38, pz]} castShadow>
          <boxGeometry args={[0.14, 2.42, 0.14]} />
          <meshStandardMaterial color="#4a3120" roughness={0.82} />
        </mesh>
      ))}

      {/* Pagar Sandaran Rendah di Sisi Barat & Utara (Terbuka Lebar ke Tenggara Menghadap Danau) */}
      <mesh position={[-1.52, 0.62, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, 3.05]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.62, -1.52]} castShadow>
        <boxGeometry args={[3.05, 0.08, 0.08]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.8} />
      </mesh>

      {/* Atap Limasan Sirap Kayu Teduh */}
      <mesh position={[0, 2.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.82, 0.9, 4]} />
        <meshStandardMaterial color="#3f4f3c" roughness={0.82} />
      </mesh>

      {/* Bangku Sudut Kayu Jati Menghadap Tenggara (Danau Senja & Rimba Bambu) */}
      <group position={[-0.55, 0.18, -0.55]} rotation={[0, Math.PI * 0.25, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.07, 1.95]} />
          <meshStandardMaterial map={textures.woodSlat} color="#7c5335" roughness={0.76} />
        </mesh>
        <mesh position={[-0.24, 0.66, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.06, 0.52, 1.92]} />
          <meshStandardMaterial map={textures.woodSlat} color="#5e3e27" roughness={0.8} />
        </mesh>
        {[-0.78, 0.78].map((bz, idx) => (
          <mesh key={`nwg-bleg-${idx}`} position={[0, 0.18, bz]} castShadow>
            <boxGeometry args={[0.48, 0.36, 0.09]} />
            <meshStandardMaterial color="#3b2618" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Lonceng Angin Bambu Wulung 7 Tabung Pentatonik di Tritisan Tenggara ([-99.15, 2.22, -53.15]) */}
      <group ref={chimeGroupRef} position={[1.35, 2.22, 1.35]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.04, 12]} />
          <meshStandardMaterial color="#451a03" roughness={0.78} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((ci) => {
          const ang = (ci / 7) * Math.PI * 2;
          const len = 0.26 + (ci % 4) * 0.055;
          return (
            <mesh
              key={`nwg-tube-${ci}`}
              position={[Math.cos(ang) * 0.13, -0.14 - len * 0.5, Math.sin(ang) * 0.13]}
              castShadow
            >
              <cylinderGeometry args={[0.018, 0.02, len, 7]} />
              <meshStandardMaterial color={ci % 2 === 0 ? '#3b2314' : '#784b2a'} roughness={0.68} />
            </mesh>
          );
        })}
      </group>

      {/* 2 Pohon Cemara Danau Penyejuk di Latar Belakang Barat Laut ([-103.2, -56.8] & [-98.2, -57.6]) */}
      {[
        [-2.7, -2.3],
        [2.3, -3.1],
      ].map(([tx, tz], idx) => (
        <group key={`nwg-pine-${idx}`} position={[tx, 0, tz]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 2.3, 8]} />
            <meshStandardMaterial color="#4a3222" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.55, 0]} castShadow>
            <coneGeometry args={[1.25, 1.85, 9]} />
            <meshStandardMaterial color="#1e4631" roughness={0.86} />
          </mesh>
          <mesh position={[0, 3.55, 0]} castShadow>
            <coneGeometry args={[0.92, 1.55, 9]} />
            <meshStandardMaterial color="#27593e" roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Lentera Surya Hangat di Plafon Pendopo */}
      <mesh position={[0, 2.34, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial
          color="#fff3c4"
          emissive="#fbbf24"
          emissiveIntensity={isWarmLit ? 2.9 : 0.25}
        />
      </mesh>
      {isWarmLit && settings.graphicsQuality !== 'potato' && (
        <pointLight position={[0, 2.14, 0]} color="#ffd584" intensity={1.7} distance={9.5} decay={1.8} />
      )}
    </group>
  );
};
