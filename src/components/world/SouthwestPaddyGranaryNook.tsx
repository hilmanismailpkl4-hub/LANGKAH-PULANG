import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface SouthwestPaddyGranaryNookProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Menghidupkan sudut paling Barat Daya Kota Senja ([-97.5, 0, 62.5]) di ujung barat pematang Lembah Sawah:
 * - Bale Lumbung Padi Tradisional berlantai kayu jati menghadap hamparan tiga petak sawah & kuntul putih
 * - Lesung & Alu Kayu ukir tradisional + Kentongan Bambu Panen petani Lembah Senja
 * - Karung goni gabah kering, tampah anyaman bambu, dan ikat padi emas gantung yang berayun lembut
 */
export const SouthwestPaddyGranaryNook: React.FC<SouthwestPaddyGranaryNookProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const sheafGroupRef = useRef<THREE.Group>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(-97.5, 62.5, 52)) return;
    const t = clock.getElapsedTime();
    if (sheafGroupRef.current) {
      sheafGroupRef.current.rotation.z = Math.sin(t * 1.55) * 0.04;
    }
  });

  return (
    <group position={[-97.5, 0, 62.5]}>
      {/* Batu Pijakan Setapak dari Pematang Tengah Sawah menuju Bale Lumbung */}
      {[5.3, 3.9, 2.65].map((sx, idx) => (
        <mesh key={`swg-step-${idx}`} position={[sx, 0.018, 0]} rotation={[0, idx * 0.4, 0]} receiveShadow>
          <cylinderGeometry args={[0.52, 0.58, 0.04, 8]} />
          <meshStandardMaterial map={textures.paving} color="#9ca3af" roughness={0.9} />
        </mesh>
      ))}

      {/* Dek Panggung Kayu Jati 3.6m x 3.2m + Anak Tangga Timur */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.18, 3.2]} />
        <meshStandardMaterial map={textures.woodSlat} color="#6b4a31" roughness={0.82} />
      </mesh>
      <mesh position={[2.02, 0.045, 0.15]} receiveShadow>
        <boxGeometry args={[0.56, 0.09, 1.45]} />
        <meshStandardMaterial map={textures.paving} color="#78716c" roughness={0.88} />
      </mesh>

      {/* 4 Tiang Bambu & Kayu Penyangga Atap Ijuk Lumbung */}
      {[
        [-1.6, -1.4],
        [1.6, -1.4],
        [-1.6, 1.4],
        [1.6, 1.4],
      ].map(([px, pz], idx) => (
        <mesh key={`swg-post-${idx}`} position={[px, 1.38, pz]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 2.42, 8]} />
          <meshStandardMaterial color="#593c24" roughness={0.82} />
        </mesh>
      ))}

      {/* Pagar Bambu Rendah Sisi Barat, Utara & Selatan (Terbuka di Timur Menghadap Hamparan Sawah) */}
      <mesh position={[-1.62, 0.62, 0]} castShadow>
        <boxGeometry args={[0.08, 0.09, 2.9]} />
        <meshStandardMaterial color="#785233" roughness={0.8} />
      </mesh>
      <mesh position={[-1.62, 0.38, 0]}>
        <boxGeometry args={[0.06, 0.07, 2.9]} />
        <meshStandardMaterial color="#8a623e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.62, -1.42]} castShadow>
        <boxGeometry args={[3.3, 0.09, 0.08]} />
        <meshStandardMaterial color="#785233" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.62, 1.42]} castShadow>
        <boxGeometry args={[3.3, 0.09, 0.08]} />
        <meshStandardMaterial color="#785233" roughness={0.8} />
      </mesh>

      {/* Atap Ijuk Lumbung Tradisional Bertingkat */}
      <mesh position={[0, 2.66, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.9, 0.92, 4]} />
        <meshStandardMaterial color="#4a3525" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.08, 0]}>
        <boxGeometry args={[0.45, 0.22, 1.35]} />
        <meshStandardMaterial color="#3b291c" roughness={0.9} />
      </mesh>

      {/* Bangku Kayu Jati Panjang Menghadap Timur (Panorama 3 Petak Sawah & Perumahan Melati) */}
      <group position={[-0.6, 0.18, 0.1]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.07, 1.95]} />
          <meshStandardMaterial map={textures.woodSlat} color="#7c5335" roughness={0.76} />
        </mesh>
        <mesh position={[-0.24, 0.66, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.06, 0.52, 1.92]} />
          <meshStandardMaterial map={textures.woodSlat} color="#5e3e27" roughness={0.8} />
        </mesh>
        {[-0.78, 0.78].map((bz, idx) => (
          <mesh key={`swg-bleg-${idx}`} position={[0, 0.18, bz]} castShadow>
            <boxGeometry args={[0.48, 0.36, 0.09]} />
            <meshStandardMaterial color="#3b2618" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Lesung & Alu Kayu Jati Tradisional di Sudut Timur-Utara Bale ([-96.55, 0.18, 61.45]) */}
      <group position={[0.95, 0.18, -1.05]}>
        {/* Badan Lesung Perahu Kayu */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.34, 0.42]} />
          <meshStandardMaterial map={textures.woodSlat} color="#5c3a21" roughness={0.82} />
        </mesh>
        {/* Cekungan Lesung Gelap di Atas */}
        <mesh position={[0, 0.415, 0]}>
          <boxGeometry args={[0.68, 0.02, 0.22]} />
          <meshStandardMaterial color="#2b1a0e" roughness={0.92} />
        </mesh>
        {/* Alu Kayu Penumbuk Padi Bersandar Miring */}
        <mesh position={[0.12, 0.56, 0.04]} rotation={[0.18, 0.2, -0.58]} castShadow>
          <cylinderGeometry args={[0.032, 0.036, 0.96, 8]} />
          <meshStandardMaterial color="#855836" roughness={0.74} />
        </mesh>
      </group>

      {/* Kentongan Bambu Panen & Papan Catatan Panen Lembah di Tiang Timur-Utara */}
      <group position={[1.52, 1.25, -1.32]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.08, 0.48, 10]} />
          <meshStandardMaterial color="#caa05a" roughness={0.72} />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.02, 0.28, 0.025]} />
          <meshStandardMaterial color="#291b0e" />
        </mesh>
      </group>

      {/* Tumpukan Karung Goni Gabah Kering & Tampah Bambu Bundar di Sudut Barat-Selatan */}
      <group position={[-1.18, 0.18, 1.05]}>
        <mesh position={[0, 0.14, 0]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.52, 0.26, 0.38]} />
          <meshStandardMaterial color="#b58d59" roughness={0.92} />
        </mesh>
        <mesh position={[0.03, 0.36, -0.02]} rotation={[0, -0.18, 0]} castShadow>
          <boxGeometry args={[0.46, 0.22, 0.34]} />
          <meshStandardMaterial color="#c49b66" roughness={0.92} />
        </mesh>
        {/* Tampah Anyaman Bambu Bersandar */}
        <mesh position={[0.32, 0.26, -0.06]} rotation={[0.1, 0.25, -1.15]} castShadow>
          <cylinderGeometry args={[0.28, 0.26, 0.035, 16]} />
          <meshStandardMaterial color="#d4a762" roughness={0.82} />
        </mesh>
      </group>

      {/* 3 Ikat Padi Emas Menguning Tergantung di Bawah Tritisan Timur Bale */}
      <group ref={sheafGroupRef} position={[1.48, 2.24, 0]}>
        {[-0.88, 0, 0.88].map((sz, idx) => (
          <group key={`swg-sheaf-${idx}`} position={[0, 0, sz]}>
            <mesh position={[0, -0.16, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.32, 6]} />
              <meshStandardMaterial color="#92400e" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.38, 0]} rotation={[Math.PI, 0, 0]} castShadow>
              <coneGeometry args={[0.14, 0.34, 7]} />
              <meshStandardMaterial color="#eab308" roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <torusGeometry args={[0.075, 0.015, 6, 12]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Lentera Gantung Hangat di Plafon Bale Lumbung */}
      <mesh position={[0, 2.32, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.22, 8]} />
        <meshStandardMaterial
          color="#fff3c4"
          emissive="#fbbf24"
          emissiveIntensity={isWarmLit ? 2.8 : 0.25}
        />
      </mesh>
      {isWarmLit && settings.graphicsQuality !== 'potato' && (
        <pointLight position={[0, 2.12, 0]} color="#ffd584" intensity={1.7} distance={9.5} decay={1.8} />
      )}
    </group>
  );
};
