import type * as THREE from 'three';

export interface LightformerProps {
  args?: ConstructorParameters<typeof THREE.PlaneGeometry>;
  form?: 'circle' | 'ring' | 'rect';
  toneMapped?: boolean;
  map?: THREE.Texture;
  intensity?: number;
  color?: THREE.ColorRepresentation;
  scale?: number | [number, number, number] | [number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  target?: [number, number, number] | THREE.Vector3;
}

export declare function Lightformer(props: LightformerProps): JSX.Element | null;
