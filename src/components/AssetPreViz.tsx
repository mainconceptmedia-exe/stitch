import React, { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Sphere, Box, Grid, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

interface AssetPreVizProps {
  config: {
    type: string;
    metadata: any;
    physics?: any;
  };
}

const CameraActor: React.FC<{ config: any }> = ({ config }) => {
  const { camera } = useThree();
  const tweenRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!camera) return;
    
    // ── Reset ─────────────────────────────────────────────────────────────────
    const cam = camera as THREE.PerspectiveCamera;
    const target = new THREE.Vector3(0, 0.8, 0);
    const physics = config.physics || {};
    
    // Kill existing animations
    tweenRef.current?.kill();

    // Reset basics
    cam.fov = physics.fov || (config.type.startsWith('SZ-') ? 45 : 50);
    cam.rotation.set(0, 0, 0);
    cam.position.set(5, 2, 5); // Default start
    cam.updateProjectionMatrix();

    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tweenRef.current = tl;

    // Helper Vectors
    const getForward = () => new THREE.Vector3().subVectors(target, cam.position).normalize();
    const getRight = () => new THREE.Vector3().crossVectors(getForward(), new THREE.Vector3(0, 1, 0)).normalize();

    // ── Logic Dispatcher ──────────────────────────────────────────────────────
    
    // 1. ANGLE LOGIC (AN-)
    if (config.type.startsWith('AN-')) {
      const h = physics.height || 1.6;
      const t = physics.tilt || 0; // In degrees
      const r = physics.roll || 0; // In degrees

      cam.position.set(5, h, 5);
      cam.lookAt(target);

      // Apply tilt as offset after lookAt
      if (t !== 0) cam.rotation.x += THREE.MathUtils.degToRad(t);
      if (r !== 0) cam.rotation.z += THREE.MathUtils.degToRad(r);

      // Subtle breath animation
      tl.to(cam.position, { y: h + 0.05, duration: 2, ease: "sine.inOut" });
    }

    // 2. MOVEMENT LOGIC (MV-)
    else if (config.type.startsWith('MV-')) {
      const speed = physics.speed || 3.0;
      const distance = physics.distance || 0;
      const f = getForward();
      const ri = getRight();

      switch (config.type) {
        case 'MV-PAN':
          tl.to(cam.rotation, { y: cam.rotation.y + Math.PI / 4, duration: speed, ease: "power1.inOut" });
          break;
        case 'MV-TILT':
          tl.to(cam.rotation, { x: cam.rotation.x + Math.PI / 6, duration: speed, ease: "power1.inOut" });
          break;
        case 'MV-DOLLY-IN':
        case 'MV-DOLLY-OUT':
          tl.to(cam.position, { 
            x: cam.position.x + f.x * distance,
            y: cam.position.y + f.y * distance,
            z: cam.position.z + f.z * distance,
            duration: speed, 
            ease: "power2.inOut",
            onUpdate: () => cam.lookAt(target)
          });
          break;
        case 'MV-TRUCK':
          tl.to(cam.position, {
            x: cam.position.x + ri.x * distance,
            z: cam.position.z + ri.z * distance,
            duration: speed,
            ease: "power1.inOut",
            onUpdate: () => cam.lookAt(target)
          });
          break;
        case 'MV-PED':
          tl.to(cam.position, { y: cam.position.y + (physics.height || 2), duration: speed, ease: "power2.inOut", onUpdate: () => cam.lookAt(target) });
          break;
        case 'MV-ZOOM':
          tl.to(cam, { fov: physics.fov || 20, duration: speed, ease: "power2.inOut", onUpdate: () => cam.updateProjectionMatrix() });
          break;
        case 'MV-ARC':
          const radius = cam.position.distanceTo(target);
          const obj = { theta: Math.atan2(cam.position.x, cam.position.z) };
          tl.to(obj, {
            theta: obj.theta + Math.PI / 2,
            duration: speed,
            ease: "none",
            onUpdate: () => {
              cam.position.x = radius * Math.sin(obj.theta);
              cam.position.z = radius * Math.cos(obj.theta);
              cam.lookAt(target);
            }
          });
          break;
        case 'MV-WHIP':
          tl.to(cam.rotation, { y: cam.rotation.y + Math.PI / 1.5, duration: 0.4, ease: "expo.out" });
          break;
      }
    }

    // 3. ADVANCED LOGIC (AV-)
    else if (config.type.startsWith('AV-')) {
      switch (config.type) {
        case 'AV-VERTIGO':
          // Dolly In + Zoom Out
          const d = -3;
          const fw = getForward();
          tl.to(cam.position, { 
            x: cam.position.x + fw.x * d, z: cam.position.z + fw.z * d, 
            duration: 3, ease: "power2.inOut", onUpdate: () => cam.lookAt(target) 
          }, 0);
          tl.to(cam, { fov: 75, duration: 3, ease: "power2.inOut", onUpdate: () => cam.updateProjectionMatrix() }, 0);
          break;
        case 'AV-CRANE':
          tl.to(cam.position, { y: 10, z: 10, duration: 5, ease: "power2.inOut", onUpdate: () => cam.lookAt(target) });
          break;
        case 'AV-SHAKE':
          tl.to(cam.rotation, { 
            x: "+=0.05", y: "+=0.08", z: "+=0.02",
            duration: 0.1, repeat: -1, yoyo: true, ease: "rough"
          });
          break;
        default:
          cam.lookAt(target);
      }
    }

    // 4. SHOT SIZE LOGIC (SZ-)
    else if (config.type.startsWith('SZ-')) {
      const d = physics.distance || 5;
      cam.position.set(d, d/2, d);
      cam.lookAt(target);
      tl.to(cam.position, { x: cam.position.x + 0.1, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut" });
    }

    return () => {
      tweenRef.current?.kill();
    };
  }, [camera, config]);

  return null;
}

export const AssetPreViz: React.FC<AssetPreVizProps> = ({ config }) => {
  return (
    <div className="w-full h-full bg-slate-1000/50 overflow-hidden">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[5, 2, 5]} fov={50} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
        <pointLight position={[-10, 5, -10]} intensity={1} color="#06b6d4" />
        <Grid infiniteGrid fadeDistance={40} sectionSize={1} cellColor="#1e293b" sectionColor="#334155" cellThickness={0.5} />
        
        {/* Core Subject (Cinematic Proxy) */}
        <group position={[0, 0, 0]}>
          <Box args={[1, 1.8, 1]} position={[0, 0.9, 0]}>
            <meshStandardMaterial color="#0f172a" wireframe />
          </Box>
          <Box args={[0.5, 0.5, 0.2]} position={[0, 1.5, 0.4]}>
             <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={5} />
          </Box>
          <Sphere args={[0.3, 32, 32]} position={[0, 2.1, 0]}>
             <meshStandardMaterial color="#475569" />
          </Sphere>
        </group>
        
        <CameraActor config={config} />
      </Canvas>
    </div>
  );
};
