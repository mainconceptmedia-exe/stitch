import React, {
  forwardRef, useImperativeHandle, useRef, useState, useCallback,
} from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Box, TransformControls, Html, Sphere, Plane, Billboard } from '@react-three/drei';
import { Plus, User, Circle, Square, Image as ImageIcon, Trash2, Edit2, Sparkles } from 'lucide-react';
import { useStore, SceneObject } from '../store/useStore';
import * as THREE from 'three';
import gsap from 'gsap';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LightingMode = 'Neon Noir' | 'Golden Hour' | 'High-Key Studio' | "V's Rebellion" | 'Default';

export const LIGHTING_PRESETS: Record<LightingMode, {
  ambient: { color: string; intensity: number };
  directional?: { color: string; intensity: number; position: [number, number, number] };
  point?: { color: string; intensity: number; position: [number, number, number] };
  promptPrefix: string;
}> = {
  'Default': {
    ambient: { color: '#ffffff', intensity: 0.6 },
    point: { color: '#ffffff', intensity: 1.5, position: [10, 10, 10] },
    promptPrefix: ''
  },
  'Neon Noir': {
    ambient: { color: '#1a0b2e', intensity: 0.4 },
    directional: { color: '#00ffff', intensity: 1.0, position: [5, 2, 5] },
    point: { color: '#ff00ff', intensity: 2.0, position: [-5, 5, -5] },
    promptPrefix: 'Neon Noir lighting, purple and cyan rim lights, deep shadows, high contrast'
  },
  'Golden Hour': {
    ambient: { color: '#4a2f1d', intensity: 0.5 },
    directional: { color: '#ffb347', intensity: 2.0, position: [10, 2, 10] },
    promptPrefix: 'Golden Hour lighting, warm 3200k amber light, long shadows, soft glow'
  },
  'High-Key Studio': {
    ambient: { color: '#ffffff', intensity: 1.2 },
    directional: { color: '#f0f8ff', intensity: 1.0, position: [0, 10, 4] },
    promptPrefix: 'High-Key Studio lighting, bright even 5600k daylight, minimal shadows, clean and professional'
  },
  "V's Rebellion": {
    ambient: { color: '#110a05', intensity: 0.2 },
    point: { color: '#ff8c00', intensity: 2.5, position: [2, 2, 2] },
    promptPrefix: "Dramatic chiaroscuro lighting, flickering candlelight, warm orange key light, heavy blacks"
  }
};

export interface CameraFrame {
  position: { x: number; y: number; z: number };
  target:   { x: number; y: number; z: number };
  fov: number;
  quaternion?: { x: number; y: number; z: number; w: number };
}

export function getLerpedPose(start: CameraFrame, end: CameraFrame, alpha: number): CameraFrame {
  const pStart = new THREE.Vector3(start.position.x, start.position.y, start.position.z);
  const pEnd = new THREE.Vector3(end.position.x, end.position.y, end.position.z);
  const pLerp = new THREE.Vector3().copy(pStart).lerp(pEnd, alpha);

  const tStart = new THREE.Vector3(start.target.x, start.target.y, start.target.z);
  const tEnd = new THREE.Vector3(end.target.x, end.target.y, end.target.z);
  const tLerp = new THREE.Vector3().copy(tStart).lerp(tEnd, alpha);

  const fovLerp = start.fov + (end.fov - start.fov) * alpha;

  let qLerp: { x: number, y: number, z: number, w: number } | undefined;
  
  if (start.quaternion && end.quaternion) {
    const qStart = new THREE.Quaternion(start.quaternion.x, start.quaternion.y, start.quaternion.z, start.quaternion.w);
    const qEnd = new THREE.Quaternion(end.quaternion.x, end.quaternion.y, end.quaternion.z, end.quaternion.w);
    const qRes = new THREE.Quaternion().copy(qStart).slerp(qEnd, alpha);
    qLerp = { x: qRes.x, y: qRes.y, z: qRes.z, w: qRes.w };
  }

  return {
    position: { x: pLerp.x, y: pLerp.y, z: pLerp.z },
    target: { x: tLerp.x, y: tLerp.y, z: tLerp.z },
    fov: fovLerp,
    quaternion: qLerp
  };
}

export interface MotionDescriptor {
  type: string;        // e.g. 'Dolly In'
  description: string; // e.g. 'Camera pushes into the subject'
  prefix: string;      // e.g. 'A slow dolly-in tracking shot'
}

export type CameraPreset = 'POV' | 'High Angle' | 'Low Angle' | 'Bird\'s Eye' | 'Close Up';

export const CAMERA_PRESETS: Record<CameraPreset, CameraFrame> = {
  'POV': {
    position: { x: 0, y: 1.7, z: 0.1 },
    target: { x: 0, y: 1.7, z: -5 },
    fov: 50
  },
  'High Angle': {
    position: { x: 3, y: 6, z: 10 },
    target: { x: 0, y: 0.5, z: 0 },
    fov: 50
  },
  'Low Angle': {
    position: { x: 1, y: 0.2, z: 4 },
    target: { x: 0, y: 1.5, z: 0 },
    fov: 50
  },
  'Bird\'s Eye': {
    position: { x: 0.1, y: 15, z: 0.1 },
    target: { x: 0, y: 0, z: 0 },
    fov: 50
  },
  'Close Up': {
    position: { x: 0, y: 1.6, z: 1.5 },
    target: { x: 0, y: 1.6, z: 0 },
    fov: 35
  }
};

export interface StageSnapshot {
  imageDataUrl: string | null;
  motion: MotionDescriptor | null;
}

export interface StageHandle {
  /** Snap and return the current camera position + target + fov (Deep Cloned) */
  snapFrame: () => { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number }; fov: number };
  /** GSAP-tween camera from start to end over 3s */
  previewCameraMotion: (start: CameraFrame, end: CameraFrame) => void;
  /** Set camera to a specific pose immediately */
  setCameraPose: (pose: CameraFrame) => void;
  /** Play a predefined cinematic camera preset */
  playPreset: (presetId: string) => void;
  /** Set global motion blur active state */
  setMotionBlur: (active: boolean) => void;
  /** Capture canvas image + current motion descriptor */
  captureLayout: (asDepth?: boolean) => Promise<StageSnapshot>;
}

// ─── Motion Classification ────────────────────────────────────────────────────

export function classifyMotion(
  start: CameraFrame,
  end: CameraFrame,
): MotionDescriptor {
  const sp = new THREE.Vector3(start.position.x, start.position.y, start.position.z);
  const ep = new THREE.Vector3(end.position.x, end.position.y, end.position.z);
  const st = new THREE.Vector3(start.target.x, start.target.y, start.target.z);
  const et = new THREE.Vector3(end.target.x, end.target.y, end.target.z);

  const forward = new THREE.Vector3().subVectors(st, sp).normalize();
  const right   = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  const dPos    = new THREE.Vector3().subVectors(ep, sp);
  const dTarget = new THREE.Vector3().subVectors(et, st);
  const dFov    = end.fov - start.fov;

  const dolly  = dPos.dot(forward);
  const crane  = dPos.y;
  const truck  = dPos.dot(right);
  const pan    = dTarget.dot(right);
  const zoom   = dFov;

  const scores: Record<string, number> = { 
    dolly: Math.abs(dolly), 
    crane: Math.abs(crane), 
    truck: Math.abs(truck), 
    pan:   Math.abs(pan),
    zoom:  Math.abs(zoom) * 0.1 // Weight FOV changes slightly less than units of distance
  };

  const dominant = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
  const threshold = 0.25;

  if (scores[dominant] < threshold) {
    return { type: 'Static', description: 'Camera holds position.', prefix: 'A static locked-off shot' };
  }

  switch (dominant) {
    case 'dolly':
      return dolly > 0
        ? { type: 'Dolly In',    description: 'Camera pushes into the subject.', prefix: 'A slow dolly-in tracking shot' }
        : { type: 'Dolly Out',   description: 'Camera pulls back from the subject.', prefix: 'A slow dolly-out pull back shot' };
    case 'zoom':
      return zoom < 0
        ? { type: 'Zoom In',     description: 'Optical zoom into the subject.', prefix: 'A tight optical zoom into the subject' }
        : { type: 'Zoom Out',    description: 'Optical zoom out revealing context.', prefix: 'An optical zoom out revealing context' };
    case 'crane':
      return crane > 0
        ? { type: 'Crane Up',    description: 'Camera rises vertically.', prefix: 'An ascending crane shot rising above' }
        : { type: 'Crane Down',  description: 'Camera descends vertically.', prefix: 'A descending crane shot dropping into' };
    case 'truck':
      return truck > 0
        ? { type: 'Truck Right', description: 'Camera slides right laterally.', prefix: 'A lateral tracking shot moving right' }
        : { type: 'Truck Left',  description: 'Camera slides left laterally.', prefix: 'A lateral tracking shot moving left' };
    case 'pan':
      return pan > 0
        ? { type: 'Pan Right',   description: 'Camera pans right across the scene.', prefix: 'A sweeping pan shot moving right' }
        : { type: 'Pan Left',    description: 'Camera pans left across the scene.', prefix: 'A sweeping pan shot moving left' };
  }

  return { type: 'Custom Move', description: 'Custom camera movement.', prefix: 'A cinematic camera move' };
}

// ─── Inner Canvas Component – exposes camera actions via callbacks ─────────────

interface CameraControllerProps {
  onReady: (ctrl: {
    snap: () => { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number }; fov: number };
    preview: (start: CameraFrame, end: CameraFrame) => void;
    setPose: (pose: CameraFrame) => void;
    playPreset: (presetId: string) => void;
    capture: () => string | null;
  }) => void;
  onPreviewStart?: () => void;
  onPreviewEnd?: () => void;
  setWhipBlur: (active: boolean) => void;
}

const CameraController: React.FC<CameraControllerProps> = ({ onReady, onPreviewStart, onPreviewEnd, setWhipBlur }) => {
  const { camera, gl, controls } = useThree();
  const tweenRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);

  React.useEffect(() => {
    const snap = (): { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number }; fov: number } => {
      if (!camera || !controls) return { position: { x: 5, y: 5, z: 5 }, target: { x: 0, y: 0, z: 0 }, fov: 50 };
      
      // Deep clone vectors to prevent mutation between Start/End frames
      const pos = camera.position.clone();
      const targetVec = (controls as any)?.target;
      const tgt = targetVec ? targetVec.clone() : new THREE.Vector3(0, 0, 0);
      const fov = (camera as THREE.PerspectiveCamera).fov;

      return {
        position: { x: pos.x, y: pos.y, z: pos.z },
        target:   { x: tgt.x, y: tgt.y, z: tgt.z },
        fov
      };
    };

    const preview = (start: CameraFrame, end: CameraFrame) => {
      // kill any running tween
      tweenRef.current?.kill();
      onPreviewStart?.();

      const proxy = { alpha: 0 };

      tweenRef.current = gsap.to(proxy, {
        alpha: 1,
        duration: 3,
        ease: 'power2.inOut',
        onStart: () => setWhipBlur(true),
        onUpdate: () => {
          const frame = getLerpedPose(start, end, proxy.alpha);
          camera.position.set(frame.position.x, frame.position.y, frame.position.z);
          if (frame.quaternion) {
            camera.quaternion.set(frame.quaternion.x, frame.quaternion.y, frame.quaternion.z, frame.quaternion.w);
          }
          if ((camera as THREE.PerspectiveCamera).fov !== frame.fov) {
            (camera as THREE.PerspectiveCamera).fov = frame.fov;
            camera.updateProjectionMatrix();
          }
          if ((controls as any)?.target) {
            (controls as any).target.set(frame.target.x, frame.target.y, frame.target.z);
            (controls as any).update?.();
          }
        },
        onComplete: () => {
          setWhipBlur(false);
          onPreviewEnd?.();
        },
      });
    };

    const setPose = (pose: CameraFrame) => {
      camera.position.set(pose.position.x, pose.position.y, pose.position.z);
      if (pose.quaternion) {
        camera.quaternion.set(pose.quaternion.x, pose.quaternion.y, pose.quaternion.z, pose.quaternion.w);
      }
      if ((controls as any)?.target) {
        (controls as any).target.set(pose.target.x, pose.target.y, pose.target.z);
        (controls as any).update?.();
      }
    };

    const playPreset = (presetId: string) => {
      if (!camera || !controls) return;
      tweenRef.current?.kill();
      onPreviewStart?.();

      const cam = camera as THREE.PerspectiveCamera;
      const target = (controls as any).target;
      const duration = (presetId === 'whip-pan' || presetId === 'dolly-zoom') ? 0.8 : 3;

      // Temporary Motion Blur for high-velocity moves
      if (presetId === 'whip-pan' || presetId === 'dolly-zoom') setWhipBlur(true);

      const tl = gsap.timeline({
        onComplete: () => {
          onPreviewEnd?.();
          setWhipBlur(false);
          cam.updateProjectionMatrix();
        }
      });

      tweenRef.current = tl;

      // Capture current state for relative moves
      const startPos = cam.position.clone();
      const startTarget = target.clone();
      const startFov = cam.fov;
      const forward = new THREE.Vector3().subVectors(startTarget, startPos).normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      switch (presetId) {
        case 'dolly-zoom': // The Vertigo
          tl.to(cam.position, { 
            x: startPos.x + forward.x * 5, 
            y: startPos.y + forward.y * 5, 
            z: startPos.z + forward.z * 5, 
            duration, ease: "power2.inOut" 
          });
          tl.to(cam, { fov: startFov + 40, duration, ease: "power2.inOut", onUpdate: () => cam.updateProjectionMatrix() }, 0);
          break;
        case 'whip-pan':
          tl.to(target, { x: startTarget.x + 20, duration, ease: "expo.inOut", onUpdate: () => (controls as any).update() });
          break;
        case 'orbit':
          const radius = startPos.distanceTo(startTarget);
          const angles = { theta: Math.atan2(startPos.x - startTarget.x, startPos.z - startTarget.z) };
          tl.to(angles, {
            theta: angles.theta + Math.PI,
            duration,
            ease: "none",
            onUpdate: () => {
              cam.position.x = startTarget.x + radius * Math.sin(angles.theta);
              cam.position.z = startTarget.z + radius * Math.cos(angles.theta);
              cam.lookAt(startTarget);
            }
          });
          break;
        case 'pedestal':
          tl.to(cam.position, { y: startPos.y + 5, duration, ease: "power1.inOut" });
          tl.to(target, { y: startTarget.y + 5, duration, ease: "power1.inOut", onUpdate: () => (controls as any).update() }, 0);
          break;
        case 'truck':
          tl.to(cam.position, { x: startPos.x + right.x * 5, z: startPos.z + right.z * 5, duration, ease: "power1.inOut" });
          tl.to(target, { x: startTarget.x + right.x * 5, z: startTarget.z + right.z * 5, duration, ease: "power1.inOut", onUpdate: () => (controls as any).update() }, 0);
          break;
        case 'pan-right':
          tl.to(target, { x: startTarget.x + 5, duration, ease: "power2.inOut", onUpdate: () => (controls as any).update() });
          break;
        case 'pan-left':
          tl.to(target, { x: startTarget.x - 5, duration, ease: "power2.inOut", onUpdate: () => (controls as any).update() });
          break;
        case 'tilt-up':
          tl.to(target, { y: startTarget.y + 3, duration, ease: "power2.inOut", onUpdate: () => (controls as any).update() });
          break;
        case 'tilt-down':
          tl.to(target, { y: startTarget.y - 3, duration, ease: "power2.inOut", onUpdate: () => (controls as any).update() });
          break;
        case 'zoom-in':
          tl.to(cam, { fov: Math.max(10, startFov - 30), duration, ease: "power2.inOut", onUpdate: () => cam.updateProjectionMatrix() });
          break;
        case 'zoom-out':
          tl.to(cam, { fov: Math.min(100, startFov + 30), duration, ease: "power2.inOut", onUpdate: () => cam.updateProjectionMatrix() });
          break;
      }
    };

    const capture = (): string | null => {
      try {
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    };

    onReady({ snap, preview, setPose, playPreset, capture });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, gl, controls]);

  // No per-frame logic needed — GSAP drives updates
  useFrame(() => {});

  return null;
};

// ─── Scene Actors ─────────────────────────────────────────────────────────────

const SceneObjectMesh: React.FC<{
  obj: SceneObject;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<SceneObject>) => void;
  onRemove: () => void;
  depthMode: boolean;
}> = ({ obj, selected, onSelect, onUpdate, onRemove, depthMode }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isEditing, setIsEditing] = useState(false);

  const materialProps = depthMode 
    ? { color: '#00FF00', toneMapped: false } 
    : { color: selected ? '#fbbf24' : (obj.type === 'character' ? '#0ea5e9' : (obj.type === 'billboard' ? '#fff' : '#06b6d4')), wireframe: obj.type !== 'billboard' && obj.type !== 'character' };

  const renderMesh = () => {
    switch (obj.type) {
      case 'character':
        return (
          <group ref={meshRef as any} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
            {/* Torso */}
            <Box args={[0.4, 0.7, 0.25]} position={[0, 1.15, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Box>
            {/* Head */}
            <Sphere args={[0.15, 16, 16]} position={[0, 1.65, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Sphere>
            {/* Legs */}
            <Box args={[0.15, 0.8, 0.15]} position={[-0.12, 0.4, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Box>
            <Box args={[0.15, 0.8, 0.15]} position={[0.12, 0.4, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Box>
            {/* Arms */}
            <Box args={[0.12, 0.65, 0.12]} position={[-0.3, 1.2, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Box>
            <Box args={[0.12, 0.65, 0.12]} position={[0.3, 1.2, 0]}>
              <meshBasicMaterial {...materialProps} />
            </Box>
          </group>
        );
      case 'sphere':
        return (
          <Sphere args={[0.5, 32, 32]} ref={meshRef} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
            <meshBasicMaterial {...materialProps} />
          </Sphere>
        );
      case 'plane':
        return (
          <Plane args={[2, 2]} ref={meshRef} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
            <meshBasicMaterial {...materialProps} side={THREE.DoubleSide} />
          </Plane>
        );
      case 'billboard':
        return (
          <Billboard position={obj.position} rotation={obj.rotation} scale={obj.scale}>
             <Plane args={[1, 1]} ref={meshRef}>
               {obj.url && !depthMode ? (
                 <meshBasicMaterial map={new THREE.TextureLoader().load(obj.url)} transparent />
               ) : (
                 <meshBasicMaterial {...materialProps} />
               )}
             </Plane>
          </Billboard>
        );
      case 'cube':
      default:
        return (
          <Box args={[1, 1, 1]} ref={meshRef} position={obj.position} rotation={obj.rotation} scale={obj.scale}>
            <meshBasicMaterial {...materialProps} />
          </Box>
        );
    }
  };

  return (
    <>
      <group onPointerDown={(e) => { e.stopPropagation(); onSelect(); }}>
        {renderMesh()}
        
        {/* Label and Tooltip */}
        {!depthMode && (
          <Html position={[obj.position[0], obj.position[1] + (obj.scale[1] * 0.6) + 0.5, obj.position[2]]} center>
            <div className="flex flex-col items-center gap-1 pointer-events-none select-none">
              <div className="bg-slate-900/80 backdrop-blur px-2 py-0.5 rounded border border-cyan-500/30 text-[10px] text-cyan-400 font-mono whitespace-nowrap shadow-xl uppercase tracking-tighter">
                {obj.name}
              </div>
              
              {selected && (
                <div className="flex gap-1 pointer-events-auto mt-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800 shadow-2xl">
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="p-1 hover:bg-slate-800 text-slate-300 rounded transition-colors"
                  >
                    <Edit2 size={10} />
                  </button>
                  <button 
                    onClick={onRemove}
                    className="p-1 hover:bg-red-900/40 text-red-400 rounded transition-colors"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              )}
            </div>
            
            {isEditing && selected && (
              <div className="mt-2 bg-slate-900 border border-slate-700 p-2 rounded shadow-2xl pointer-events-auto min-w-[120px]">
                <input 
                  autoFocus
                  defaultValue={obj.name}
                  onBlur={(e) => { onUpdate({ name: e.target.value }); setIsEditing(false); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') { onUpdate({ name: e.currentTarget.value }); setIsEditing(false); } }}
                  className="w-full bg-black text-[10px] p-1 rounded border border-slate-800 outline-none text-white"
                />
                {obj.type === 'billboard' && (
                  <input 
                    placeholder="PNG URL..."
                    defaultValue={obj.url}
                    onBlur={(e) => onUpdate({ url: e.target.value })}
                    className="w-full bg-black text-[10px] p-1 rounded border border-slate-800 outline-none text-white mt-1"
                  />
                )}
              </div>
            )}
          </Html>
        )}
      </group>

      {selected && meshRef.current && (
        <TransformControls 
          object={meshRef.current} 
          mode="translate" 
          onMouseUp={() => {
            if (meshRef.current) {
               const pos = meshRef.current.position;
               const rot = meshRef.current.rotation;
               const sca = meshRef.current.scale;
               onUpdate({
                 position: [pos.x, pos.y, pos.z],
                 rotation: [rot.x, rot.y, rot.z],
                 scale: [sca.x, sca.y, sca.z],
               });
            }
          }}
        />
      )}
    </>
  );
};

const SceneActors: React.FC<{ isPreviewing?: boolean, depthMode?: boolean }> = ({ isPreviewing, depthMode = false }) => {
  const { sceneObjects, activeSceneId, updateSceneObject, removeSceneObject } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentObjects = sceneObjects.filter(o => o.sceneId === activeSceneId);

  return (
    <>
      <Grid infiniteGrid fadeDistance={50} sectionSize={1}
        cellColor="#334155" sectionColor="#475569" />

      {currentObjects.map((obj) => (
        <SceneObjectMesh 
          key={obj.id}
          obj={obj}
          selected={selectedId === obj.id}
          onSelect={() => setSelectedId(obj.id)}
          onUpdate={(updates) => updateSceneObject(obj.id, updates)}
          onRemove={() => removeSceneObject(obj.id)}
          depthMode={depthMode}
        />
      ))}

      <OrbitControls makeDefault enabled={!selectedId && !isPreviewing} enablePan />
    </>
  );
};

// ─── Scene Lighting ───────────────────────────────────────────────────────────

const SceneLighting: React.FC<{ mode: LightingMode }> = ({ mode }) => {
  const preset = LIGHTING_PRESETS[mode];
  const pointRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (mode === "V's Rebellion" && pointRef.current) {
      const t = clock.getElapsedTime();
      const flicker = Math.sin(t * 15) * 0.1 + Math.sin(t * 22) * 0.05 + Math.sin(t * 7) * 0.2;
      pointRef.current.intensity = (preset.point?.intensity || 2.5) * (1 + flicker);
    }
  });

  return (
    <>
      <ambientLight color={preset.ambient.color} intensity={preset.ambient.intensity} />
      {preset.directional && (
        <directionalLight 
          color={preset.directional.color} 
          intensity={preset.directional.intensity} 
          position={preset.directional.position} 
        />
      )}
      {preset.point && (
        <pointLight 
          ref={pointRef}
          color={preset.point.color} 
          intensity={preset.point.intensity} 
          position={preset.point.position} 
        />
      )}
    </>
  );
};

// ─── Stage ────────────────────────────────────────────────────────────────────

interface StageProps {
  lightingMode?: LightingMode;
  onLightingChange?: (mode: LightingMode) => void;
}

export const Stage = forwardRef<StageHandle, StageProps>(({ lightingMode = 'Default', onLightingChange }, ref) => {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [depthMode, setDepthMode] = useState(false);
  const [whipBlur, setWhipBlur] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const { addSceneObject } = useStore();

  const cameraCtrl = useRef<{
    snap: () => { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number }; fov: number };
    preview: (s: CameraFrame, e: CameraFrame) => void;
    setPose: (p: CameraFrame) => void;
    playPreset: (presetId: string) => void;
    capture: () => string | null;
  } | null>(null);

  // The most recently classified motion (updated when preview is triggered)
  const activeMotionRef = useRef<MotionDescriptor | null>(null);

  useImperativeHandle(ref, () => ({
    snapFrame: () => {
      return cameraCtrl.current?.snap() ?? {
        position: { x: 5, y: 5, z: 5 },
        target:   { x: 0, y: 0, z: 0 },
        fov: 50
      };
    },

    setMotionBlur: (active: boolean) => {
      setWhipBlur(active);
    },

    previewCameraMotion: (start: CameraFrame, end: CameraFrame) => {
      activeMotionRef.current = classifyMotion(start, end);
      cameraCtrl.current?.preview(start, end);
    },

    setCameraPose: (pose: CameraFrame) => {
      cameraCtrl.current?.setPose(pose);
    },

    playPreset: (presetId: string) => {
      // Map IDs to human-readable descriptors for AI injection
      const descriptions: Record<string, string> = {
        'dolly-zoom': 'A dramatic Vertigo-style dolly zoom',
        'whip-pan': 'A high-velocity whip pan transition',
        'orbit': 'A 180-degree circular arc move',
        'pedestal': 'A vertical rising pedestal move',
        'truck': 'A lateral tracking shot moving right',
      };

      activeMotionRef.current = {
        type: presetId.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
        description: 'Automated preset move.',
        prefix: descriptions[presetId] || 'A cinematic camera move'
      };

      cameraCtrl.current?.playPreset(presetId);
    },

    captureLayout: async (asDepth?: boolean): Promise<StageSnapshot> => {
      if (asDepth) {
        setDepthMode(true);
        // Wait for materials to update and a frame to render
        await new Promise(resolve => setTimeout(resolve, 60));
      }
      
      const data = cameraCtrl.current?.capture() ?? null;
      
      if (asDepth) {
        setDepthMode(false);
      }

      return {
        imageDataUrl: data,
        motion: activeMotionRef.current,
      };
    },
  }));

  const handleReady = useCallback((ctrl: typeof cameraCtrl.current) => {
    cameraCtrl.current = ctrl;
  }, []);

  const spawnObject = (type: SceneObject['type']) => {
    const names = {
      character: 'CHARACTER',
      cube: 'BLOCK',
      sphere: 'PROP',
      plane: 'WALL',
      billboard: '2D ASSET'
    };
    addSceneObject({
      type,
      name: names[type],
      position: [0, type === 'plane' ? 0 : 0.5, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    });
    setShowAddMenu(false);
  };

  return (
    <div className="relative h-full w-full bg-slate-900 group/stage overflow-hidden">
      <div 
        className={`h-full w-full transition-all duration-300 ${whipBlur ? 'blur-md brightness-110 scale-105' : 'blur-0 scale-100'}`}
      >
        <Canvas
          camera={{ position: [5, 5, 5], fov: 50 }}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
        >
          <SceneLighting mode={lightingMode} />
          <SceneActors isPreviewing={isPreviewing} depthMode={depthMode} />
          <CameraController 
            onReady={handleReady} 
            onPreviewStart={() => setIsPreviewing(true)} 
            onPreviewEnd={() => setIsPreviewing(false)} 
            setWhipBlur={setWhipBlur}
          />
        </Canvas>
      </div>

      {/* Asset Overlay Bottom-Left */}
      <div className="absolute bottom-6 left-6 z-50 flex flex-col-reverse gap-3 items-start">
        <button
          onClick={() => setShowAddMenu(!showAddMenu)}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-2xl
            ${showAddMenu ? 'bg-red-600 rotate-45' : 'bg-cyan-600 hover:bg-cyan-500'}
          `}
        >
          <Plus size={24} className="text-white" />
        </button>

        {showAddMenu && (
          <div className="flex flex-col gap-2 bg-slate-950/90 backdrop-blur-xl border border-slate-800 p-2 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
            <button 
              onClick={() => spawnObject('character')}
              className="flex items-center gap-3 px-4 py-2 hover:bg-cyan-600/20 text-slate-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-cyan-600 transition-colors">
                <User size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">Character</span>
            </button>
            <button 
              onClick={() => spawnObject('cube')}
              className="flex items-center gap-3 px-4 py-2 hover:bg-cyan-600/20 text-slate-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-cyan-600 transition-colors">
                <Square size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">Block</span>
            </button>
            <button 
              onClick={() => spawnObject('sphere')}
              className="flex items-center gap-3 px-4 py-2 hover:bg-cyan-600/20 text-slate-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-cyan-600 transition-colors">
                <Circle size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">Sphere</span>
            </button>
            <button 
              onClick={() => spawnObject('plane')}
              className="flex items-center gap-3 px-4 py-2 hover:bg-cyan-600/20 text-slate-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-cyan-600 transition-colors">
                <Square size={16} className="rotate-45" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">Wall</span>
            </button>
            <button 
              onClick={() => spawnObject('billboard')}
              className="flex items-center gap-3 px-4 py-2 hover:bg-cyan-600/20 text-slate-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-cyan-600 transition-colors">
                <ImageIcon size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">2D Asset</span>
            </button>
          </div>
        )}
      </div>

      {/* Lighting Preset Overlay Bottom-Right */}
      <div className="absolute bottom-6 right-6 z-50 flex items-center gap-1.5 p-1.5 bg-slate-950/60 backdrop-blur rounded-2xl border border-slate-800 shadow-2xl">
        {(Object.keys(LIGHTING_PRESETS) as LightingMode[]).map((m) => (
          <button
            key={m}
            onClick={() => onLightingChange?.(m)}
            title={m}
            className={`
              w-8 h-8 rounded-xl flex items-center justify-center transition-all
              ${lightingMode === m ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-900/40 text-slate-500 hover:bg-slate-800 hover:text-slate-300'}
            `}
          >
            <Sparkles size={14} />
          </button>
        ))}
      </div>

      {/* Depth Mode Toggle for debugging */}
      <button 
        onClick={() => setDepthMode(!depthMode)}
        className={`
          absolute bottom-6 right-64 z-50 px-3 py-1 rounded-full border text-[10px] font-black tracking-widest uppercase transition-all
          ${depthMode ? 'bg-green-600 border-green-400 text-white' : 'bg-slate-900/50 border-slate-700 text-slate-500'}
        `}
      >
        Depth Mode: {depthMode ? 'ON' : 'OFF'}
      </button>
    </div>
  );
});

Stage.displayName = 'Stage';