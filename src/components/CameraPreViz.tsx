import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Sphere, Box, Grid, PerspectiveCamera, Center } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { RotateCcw, X, Camera } from 'lucide-react';

interface CameraPreVizProps {
  shotCode: string;
  movement?: string;
  shouldAnimate?: boolean;
  onMoveChange?: (isMoving: boolean) => void;
  onClose?: () => void;
}

const Character: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Bronze-Accented Cube */}
      <Box args={[1, 2, 1]} position={[0, 1, 0]}>
        <meshStandardMaterial 
          color="#1e293b" 
          metalness={0.9} 
          roughness={0.1} 
          envMapIntensity={1}
        />
        {/* Bronze Accents / Edges */}
        <Box args={[1.02, 0.05, 1.02]} position={[0, 1, 0]}>
          <meshStandardMaterial color="#cd7f32" emissive="#cd7f32" emissiveIntensity={2} />
        </Box>
        <Box args={[1.02, 0.05, 1.02]} position={[0, -1, 0]}>
          <meshStandardMaterial color="#cd7f32" emissive="#cd7f32" emissiveIntensity={2} />
        </Box>
      </Box>
      
      {/* Head Proxy */}
      <Sphere args={[0.3, 32, 32]} position={[0, 2.3, 0]}>
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
      </Sphere>
    </group>
  );
};

const CameraRig: React.FC<{ 
  shotCode: string; 
  movement?: string; 
  shouldAnimate: boolean;
  replayKey: number;
  onMoveChange: (isMoving: boolean) => void;
}> = ({ shotCode, movement = 'none', shouldAnimate, replayKey, onMoveChange }) => {
  const { camera } = useThree();
  const rigRef = useRef<THREE.Group>(null);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!rigRef.current || !camera || !shouldAnimate) return;
    
    // ── Setup ─────────────────────────────────────────────────────────────────
    const target = new THREE.Vector3(0, 1.2, 0);
    const rig = rigRef.current;
    
    // Kill existing
    tweenRef.current?.kill();

    // Reset Rig
    rig.position.set(5, 2, 5);
    rig.lookAt(target);
    rig.rotation.z = 0; // Reset roll

    // Reset Main Viewing Camera (Director Perspective)
    camera.position.set(8, 6, 8);
    camera.lookAt(0, 1, 0);
    (camera as THREE.PerspectiveCamera).fov = 45;
    camera.updateProjectionMatrix();

    const tl = gsap.timeline({ 
      onStart: () => onMoveChange(true),
      onComplete: () => onMoveChange(false)
    });
    tweenRef.current = tl;

    const moveType = movement.toLowerCase();
    const forward = () => new THREE.Vector3().subVectors(target, rig.position).normalize();
    const right = () => new THREE.Vector3().crossVectors(forward(), new THREE.Vector3(0, 1, 0)).normalize();

    // ── Movement Dispatcher ────────────────────────────────────────────────────
    switch (moveType) {
      case 'pan_left':
        tl.to(rig.rotation, { y: rig.rotation.y + Math.PI / 4, duration: 2.5, ease: "power2.inOut" });
        break;
      case 'pan_right':
        tl.to(rig.rotation, { y: rig.rotation.y - Math.PI / 4, duration: 2.5, ease: "power2.inOut" });
        break;
      case 'tilt_up':
        tl.to(rig.rotation, { x: rig.rotation.x + Math.PI / 6, duration: 2.5, ease: "power2.inOut" });
        break;
      case 'tilt_down':
        tl.to(rig.rotation, { x: rig.rotation.x - Math.PI / 6, duration: 2.5, ease: "power2.inOut" });
        break;
      case 'whip_right':
        tl.to(rig.rotation, { y: rig.rotation.y - Math.PI / 2, duration: 0.4, ease: "power4.inOut" });
        break;
      case 'dolly_in':
      case 'push_in':
        {
          const f = forward();
          const dist = moveType === 'push_in' ? 2 : 4;
          tl.to(rig.position, { 
            x: rig.position.x + f.x * dist, y: rig.position.y + f.y * dist, z: rig.position.z + f.z * dist,
            duration: 3, ease: "power2.inOut", onUpdate: () => rig.lookAt(target)
          });
        }
        break;
      case 'dolly_out':
      case 'pull_out':
        {
          const f = forward();
          const dist = moveType === 'pull_out' ? 2 : 4;
          tl.to(rig.position, { 
            x: rig.position.x - f.x * dist, y: rig.position.y - f.y * dist, z: rig.position.z - f.z * dist,
            duration: 3, ease: "power2.inOut", onUpdate: () => rig.lookAt(target)
          });
        }
        break;
      case 'truck_left':
        {
          const r = right();
          tl.to(rig.position, { 
            x: rig.position.x - r.x * 3, z: rig.position.z - r.z * 3,
            duration: 3, ease: "power2.inOut", onUpdate: () => rig.lookAt(target)
          });
        }
        break;
      case 'truck_right':
        {
          const r = right();
          tl.to(rig.position, { 
            x: rig.position.x + r.x * 3, z: rig.position.z + r.z * 3,
            duration: 3, ease: "power2.inOut", onUpdate: () => rig.lookAt(target)
          });
        }
        break;
      case 'ped_up':
      case 'crane_up':
        tl.to(rig.position, { y: 6, duration: 4, ease: "power2.inOut", onUpdate: () => rig.lookAt(target) });
        break;
      case 'ped_down':
      case 'crane_down':
        tl.to(rig.position, { y: 0.5, duration: 4, ease: "power2.inOut", onUpdate: () => rig.lookAt(target) });
        break;
      case 'arc':
      case 'orbit':
        {
          const radius = rig.position.distanceTo(target);
          const currentAngle = Math.atan2(rig.position.x - target.x, rig.position.z - target.z);
          const obj = { angle: currentAngle };
          tl.to(obj, { 
            angle: currentAngle + Math.PI / 2, 
            duration: 4, ease: "none", 
            onUpdate: () => {
              rig.position.x = target.x + radius * Math.sin(obj.angle);
              rig.position.z = target.z + radius * Math.cos(obj.angle);
              rig.lookAt(target);
            }
          });
        }
        break;
      case 'zoom_in':
        tl.to(camera, { fov: 20, duration: 3, ease: "power2.inOut", onUpdate: () => (camera as THREE.PerspectiveCamera).updateProjectionMatrix() });
        break;
      case 'zoom_out':
        tl.to(camera, { fov: 75, duration: 3, ease: "power2.inOut", onUpdate: () => (camera as THREE.PerspectiveCamera).updateProjectionMatrix() });
        break;
      case 'dolly_zoom':
        {
          const f = forward();
          tl.to(rig.position, { 
            x: rig.position.x + f.x * 2, z: rig.position.z + f.z * 2,
            duration: 3, ease: "power2.inOut", onUpdate: () => rig.lookAt(target)
          }, 0);
          tl.to(camera, { fov: 80, duration: 3, ease: "power2.inOut", onUpdate: () => (camera as THREE.PerspectiveCamera).updateProjectionMatrix() }, 0);
        }
        break;
      case 'roll':
        tl.to(rig.rotation, { z: Math.PI / 4, duration: 2.5, ease: "power2.inOut" });
        break;
      case 'rack':
        // Simulating focus shift with a pulse on the lens glow
        tl.to(rig.children[2].scale, { x: 1.5, y: 1.5, duration: 1, repeat: 1, yoyo: true });
        break;
      case 'handheld':
      case 'steadicam':
        tl.to(rig.position, { 
          x: "+=0.2", y: "+=0.15", z: "+=0.2",
          duration: 0.2, repeat: 15, yoyo: true, ease: moveType === 'handheld' ? "rough" : "sine.inOut"
        });
        break;
      default:
        rig.lookAt(target);
        tl.to(rig.position, { y: "+=0.2", duration: 2, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }

    return () => {
      tweenRef.current?.kill();
    };
  }, [camera, movement, replayKey, rigRef, shouldAnimate]);


  return (
    <group ref={rigRef}>
      {/* The Camera Mesh itself */}
      <Box args={[0.4, 0.4, 0.6]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#0f172a" metalness={1} roughness={0} />
      </Box>
      <Box args={[0.1, 0.1, 0.8]} position={[0, 0, -0.4]}>
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </Box>
      {/* Lens Glow */}
      <Box args={[0.2, 0.2, 0.05]} position={[0, 0, -0.8]}>
        <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={4} />
      </Box>
      {/* Rig Body */}
      <Box args={[0.6, 0.2, 0.4]} position={[0, -0.3, 0]}>
        <meshStandardMaterial color="#1e293b" />
      </Box>
    </group>
  );
}

export const CameraPreViz: React.FC<CameraPreVizProps> = ({ shotCode, movement, shouldAnimate = false, onMoveChange, onClose }) => {
  const [replayKey, setReplayKey] = useState(0);
  const [isHighlightMoving, setIsHighlightMoving] = useState(false);

  useEffect(() => {
    onMoveChange?.(isHighlightMoving);
  }, [isHighlightMoving, onMoveChange]);

  return (
    <div className="w-full h-full bg-slate-1000 relative overflow-hidden group/previz">
      <Canvas shadows gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[8, 6, 8]} fov={45} near={0.1} far={1000} />
        
        {/* High-Contrast Director Grid */}
        <Grid 
          infiniteGrid 
          fadeDistance={50} 
          sectionSize={1} 
          cellSize={0.5}
          cellColor="#334155" 
          sectionColor="#0ea5e9" 
          cellThickness={1} 
          sectionThickness={1.5}
        />
        
        <ambientLight intensity={0.4} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
        <pointLight position={[-10, 10, -10]} color="#cd7f32" intensity={1} />
        
        <Character />
        <CameraRig 
          shotCode={shotCode} 
          movement={movement}
          shouldAnimate={shouldAnimate}
          replayKey={replayKey} 
          onMoveChange={setIsHighlightMoving}
        />
      </Canvas>

      {/* Cinematic Motion Blur Overlay (Dynamic Sensitivity) */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-all duration-300 z-10 ${isHighlightMoving ? 'opacity-100' : 'opacity-0'}`}
        style={{ 
          backdropFilter: movement?.toLowerCase().includes('whip') 
            ? 'contrast(1.4) saturate(1.4) brightness(1.2)' 
            : 'contrast(1.1) brightness(1.05)',
          boxShadow: movement?.toLowerCase().includes('whip')
            ? 'inset 0 0 150px rgba(6,182,212,0.2)'
            : 'none'
        }}
      />

      {/* Overlay UI (Director's HUD) */}
      <div className="absolute inset-x-0 top-0 p-4 flex justify-between items-start pointer-events-none z-50">
         <div className="flex flex-col gap-1 pointer-events-auto">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl px-3 py-1.5 rounded-lg border border-white/10">
               <Camera size={14} className="text-cyan-400" />
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{shotCode}</span>
            </div>
            <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest pl-2">FPV_PREVIZ_ACTIVE</div>
         </div>
         
         {onClose && (
           <button 
             onClick={onClose}
             className="w-10 h-10 rounded-full bg-black/60 text-white border border-white/10 flex items-center justify-center hover:bg-cyan-500 hover:border-cyan-400 transition-all shadow-2xl pointer-events-auto group/close"
           >
             <X size={18} className="group-hover:rotate-90 transition-transform" />
           </button>
         )}
      </div>

      <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none z-50">
         <button 
           onClick={() => setReplayKey(prev => prev + 1)}
           className={`
             px-6 h-10 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all duration-700 pointer-events-auto
             ${isHighlightMoving 
               ? 'opacity-0 scale-90 translate-y-4 pointer-events-none' 
               : 'opacity-100 scale-100 translate-y-0 bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.5)]'
             }
           `}
         >
           <RotateCcw size={14} />
           Revalidate Move
         </button>
      </div>

      {/* Frame Vignette */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-20" />
    </div>
  );
};
