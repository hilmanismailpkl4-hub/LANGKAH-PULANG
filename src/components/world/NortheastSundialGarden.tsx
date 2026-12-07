import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface NortheastSundialGardenProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Menghidupkan sudut Timur Laut Kota Senja di sebelah utara Stasiun Kereta Tua ([80.5, 0, -40.5]):
 * - Pelataran Batu Andesit Segi Delapan & Tugu Jam Matahari Kuningan "Penunjuk Waktu Senja 1932"
 * - Kanopi Lengkung Besi Tempa Berpanel Kaca Patri Warna Senja + Bangku Baca Kayu Jati
 * - Lentera Taman Klasik & Bak Tanaman Hias Tepi Rel Utara
 */
export const NortheastSundialGarden: React.FC<NortheastSundialGardenProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const dialRingRef = useRef<THREE.Mesh>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  // Arah bayangan jarum jam matahari mengikuti posisi matahari nyata
  const shadowAngle =
    timeOfDay === 'morning' ? -0.95 : timeOfDay === 'sunset' ? 1.05 : 0.45;
  const shadowOpacity =
    timeOfDay === 'morning' ? 0.34 : timeOfDay === 'sunset' ? 0.42 : timeOfDay === 'rain_dusk' ? 0.12 : 0.06;

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(80.5, -40.5, 52)) return;
    const t = clock.getElapsedTime();
    if (dialRingRef.current) {
      dialRingRef.current.rotation.z = t * 0.18;
    }
  });

  return (
    <group position={[80.5, 0, -40.5]}>
      {/* Pelataran Batu Andesit Segi Delapan */}
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[4.1, 4.25, 0.07, 8]} />
        <meshStandardMaterial map={textures.paving} color="#585e68" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.075, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.65, 0.03, 16]} />
        <meshStandardMaterial color="#78716c" roughness={0.82} />
      </mesh>

      {/* Cincin Kompas Batu (U - T - S - B) */}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, idx) => (
        <mesh
          key={`ne-comp-${idx}`}
          position={[Math.sin(ang) * 2.1, 0.095, Math.cos(ang) * 2.1]}
          rotation={[0, ang, 0]}
        >
          <boxGeometry args={[0.18, 0.02, 0.48]} />
          <meshStandardMaterial color={idx === 2 ? '#d97706' : '#cbd5e1'} roughness={0.5} metalness={0.35} />
        </mesh>
      ))}

      {/* === TUGU JAM MATAHARI KUNINGAN 1932 (TENGAH PELATARAN) === */}
      <group position={[0, 0.08, 0]}>
        {/* Umpak Batu Berundak */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.64, 0.44, 8]} />
          <meshStandardMaterial color="#4b5563" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.66, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.36, 0.44, 0.46, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.76} />
        </mesh>

        {/* Piringan Jam Matahari Kuningan Berukir */}
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.54, 0.5, 0.07, 20]} />
          <meshStandardMaterial color="#c8963e" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh
          ref={dialRingRef}
          position={[0, 0.962, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.38, 0.47, 24]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={isWarmLit ? 1.3 : 0.22}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Sirip Segitiga Gnomon Kuningan Penangkap Sinar */}
        <mesh position={[0, 1.12, -0.06]} rotation={[0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.035, 0.36, 0.32]} />
          <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
        </mesh>

        {/* Jejak Bayangan Jarum Jam di Atas Piringan */}
        <group position={[0, 0.964, 0]} rotation={[0, shadowAngle, 0]}>
          <mesh position={[0, 0, 0.21]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.045, 0.42]} />
            <meshBasicMaterial color="#1e1b18" transparent opacity={shadowOpacity} depthWrite={false} />
          </mesh>
        </group>

        {/* Plakat Inskripsi Kuningan 1932 Menghadap Selatan-Barat */}
        <mesh position={[-0.26, 0.68, 0.34]} rotation={[-0.35, -0.55, 0]}>
          <boxGeometry args={[0.28, 0.18, 0.025]} />
          <meshStandardMaterial
            color="#d9a441"
            emissive="#f59e0b"
            emissiveIntensity={isWarmLit ? 0.45 : 0.12}
            metalness={0.68}
            roughness={0.32}
          />
        </mesh>
      </group>

      {/* === KANOPI KACA PATRI WARNA SENJA & BANGKU KAYU JATI (BARAT PELATARAN: [77.6, 0, -40.5]) === */}
      <group position={[-2.9, 0, 0]}>
        {/* Bangku Kayu Jati Menghadap Timur (ke Jam Matahari & Kereta Lewat) */}
        <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.07, 2.15]} />
          <meshStandardMaterial map={textures.woodSlat} color="#6b4429" roughness={0.78} />
        </mesh>
        <mesh position={[-0.24, 0.74, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.06, 0.56, 2.12]} />
          <meshStandardMaterial map={textures.woodSlat} color="#5c3a22" roughness={0.8} />
        </mesh>
        {[-0.85, 0.85].map((bz, idx) => (
          <mesh key={`ne-leg-${idx}`} position={[0, 0.21, bz]} castShadow>
            <boxGeometry args={[0.48, 0.42, 0.09]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* 4 Tiang Besi Tempa Hitam Klasik Penyangga Kanopi Kaca Patri */}
        {[
          [-0.58, -1.28],
          [0.58, -1.28],
          [-0.58, 1.28],
          [0.58, 1.28],
        ].map(([px, pz], idx) => (
          <mesh key={`ne-can-p-${idx}`} position={[px, 1.28, pz]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 2.45, 8]} />
            <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.35} />
          </mesh>
        ))}

        {/* Bingkai Atap & 3 Panel Kaca Patri (Amber Senja, Hijau Daun, Biru Langit) */}
        <mesh position={[0, 2.52, 0]} castShadow>
          <boxGeometry args={[1.55, 0.07, 2.85]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        {[
          { z: -0.88, col: '#f59e0b' },
          { z: 0, col: '#10b981' },
          { z: 0.88, col: '#38bdf8' },
        ].map((pane, idx) => (
          <mesh key={`ne-glass-${idx}`} position={[0, 2.56, pane.z]}>
            <boxGeometry args={[1.32, 0.03, 0.78]} />
            <meshStandardMaterial
              color={pane.col}
              emissive={pane.col}
              emissiveIntensity={isWarmLit ? 1.15 : 0.35}
              transparent
              opacity={0.78}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* 2 Bak Tanaman Bunga & Lentera Taman Klasik */}
      {[
        [2.35, -2.25],
        [2.35, 2.25],
      ].map(([bx, bz], idx) => (
        <group key={`ne-planter-${idx}`} position={[bx, 0, bz]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.48, 0.42, 0.42, 10]} />
            <meshStandardMaterial color="#6b7280" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow>
            <dodecahedronGeometry args={[0.42, 1]} />
            <meshStandardMaterial color="#2f6f44" roughness={0.85} />
          </mesh>
          <mesh position={[0.12, 0.78, -0.06]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color={idx === 0 ? '#fbbf24' : '#f472b6'} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Tiang Lampu Taman Heritage di Sisi Utara Pelataran */}
      <group position={[0.2, 0, -3.15]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.08, 2.85, 8]} />
          <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.38} />
        </mesh>
        <mesh position={[0, 2.95, 0]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={isWarmLit ? 2.8 : 0.25}
          />
        </mesh>
        {isWarmLit && settings.graphicsQuality !== 'potato' && (
          <pointLight position={[0, 2.65, 0]} color="#ffd584" intensity={1.75} distance={10.5} decay={1.8} />
        )}
      </group>
    </group>
  );
};
