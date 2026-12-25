import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';

export type GlobeRouteKey = 'jfk' | 'sin' | 'hnd';

interface GlobeStageProps {
  activeRoute: GlobeRouteKey;
}

const GLOBE_RADIUS = 1.74;

/** Convert geographic lat/lon (degrees) to a 3D point on a sphere. */
function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const CITIES = {
  zrh: { lat: 47.46, lon: 8.55 },
  jfk: { lat: 40.64, lon: -73.78 },
  sin: { lat: 1.36, lon: 103.99 },
  hnd: { lat: 35.55, lon: 139.78 },
} as const;

const ROUTE_SPECS: Record<
  GlobeRouteKey,
  {
    dest: keyof typeof CITIES;
    arcHeight: number;
    jetShiftX: number;
    jetShiftY: number;
    jetRotate: number;
  }
> = {
  jfk: { dest: 'jfk', arcHeight: 0.56, jetShiftX: -12, jetShiftY: 0, jetRotate: 0 },
  sin: { dest: 'sin', arcHeight: 0.68, jetShiftX: 8, jetShiftY: -8, jetRotate: -3 },
  hnd: { dest: 'hnd', arcHeight: 0.72, jetShiftX: -4, jetShiftY: -12, jetRotate: 2.5 },
};

/** Realistic dark-glass Earth sphere + graticule rotating smoothly and continuously 360°. */
function RealisticEarthSphere() {
  const earthMap = useTexture('/images/earth-dark-texture.jpg');
  const spinGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    earthMap.colorSpace = THREE.SRGBColorSpace;
    earthMap.anisotropy = 8;
    earthMap.needsUpdate = true;
  }, [earthMap]);

  useFrame((_, delta) => {
    if (!spinGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    // Smooth, uninterrupted continuous 360° planetary rotation
    spinGroupRef.current.rotation.y += dt * 0.24;
  });

  return (
    <group>
      {/* Continuously Rotating Earth + Wireframe Graticule */}
      <group ref={spinGroupRef}>
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 72, 72]} />
          <meshPhysicalMaterial
            map={earthMap}
            emissiveMap={earthMap}
            emissive="#38BDF8"
            emissiveIntensity={0.55}
            bumpMap={earthMap}
            bumpScale={0.028}
            color="#D2E4F5"
            roughness={0.32}
            metalness={0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.18}
            transparent
            opacity={0.96}
          />
        </mesh>
        <GraticuleRings />
      </group>

      {/* Smoked-glass translucent outer specular shell */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.006, 64, 64]} />
        <meshPhysicalMaterial
          color="#0F1B2E"
          roughness={0.14}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.12}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Fallback dark obsidian sphere while Earth texture streams in. */
function FallbackEarthSphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <meshPhysicalMaterial
        color="#0B1220"
        roughness={0.45}
        metalness={0.3}
        transparent
        opacity={0.94}
      />
    </mesh>
  );
}

/** Custom Fresnel atmospheric rim shader around the Earth globe. */
function AtmosphereRim() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#38BDF8') },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.1);
            gl_FragColor = vec4(uColor, fresnel * 0.65);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh material={material}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.045, 64, 64]} />
    </mesh>
  );
}

/** Crisp subtle latitude and longitude wireframe graticule rings around the globe. */
function GraticuleRings() {
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const r = GLOBE_RADIUS * 1.008;

    const lats = [-60, -30, 0, 30, 60];
    const segs = 72;
    for (const lat of lats) {
      for (let i = 0; i < segs; i++) {
        const lon1 = (i / segs) * 360 - 180;
        const lon2 = ((i + 1) / segs) * 360 - 180;
        const p1 = latLonToVec3(lat, lon1, r);
        const p2 = latLonToVec3(lat, lon2, r);
        positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    }

    const lons = [0, 30, 60, 90, 120, 150, 180, -150, -120, -90, -60, -30];
    const latSegs = 48;
    for (const lon of lons) {
      for (let i = 0; i < latSegs; i++) {
        const lat1 = -85 + (i / latSegs) * 170;
        const lat2 = -85 + ((i + 1) / latSegs) * 170;
        const p1 = latLonToVec3(lat1, lon, r);
        const p2 = latLonToVec3(lat2, lon, r);
        positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geom;
  }, []);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#7DD3FC" transparent opacity={0.13} />
    </lineSegments>
  );
}

/** Sweeping outer global corridor orbital rings with subtle waypoint dots (matching the Stitch reference). */
function SweepingOrbitalRings({ reducedMotion }: { reducedMotion: boolean }) {
  const ringsRef = useRef<THREE.Group>(null);

  const ringSpecs = useMemo(
    () => [
      { radius: GLOBE_RADIUS * 1.15, rot: [0.68, 0.42, -0.35] as [number, number, number], opacity: 0.42, dots: [0.3, 1.9, 3.8] },
      { radius: GLOBE_RADIUS * 1.21, rot: [-0.55, 0.85, 0.52] as [number, number, number], opacity: 0.32, dots: [0.9, 2.7, 5.1] },
      { radius: GLOBE_RADIUS * 1.12, rot: [1.18, -0.32, 0.28] as [number, number, number], opacity: 0.26, dots: [1.4, 4.2] },
    ],
    []
  );

  useFrame((_, delta) => {
    if (!ringsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const speed = reducedMotion ? 0.35 : 1;
    ringsRef.current.rotation.y -= dt * 0.11 * speed;
    ringsRef.current.rotation.z += dt * 0.03 * speed;
  });

  return (
    <group ref={ringsRef}>
      {ringSpecs.map((spec, idx) => (
        <group key={idx} rotation={spec.rot}>
          <mesh>
            <torusGeometry args={[spec.radius, 0.0045, 8, 128]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={spec.opacity} />
          </mesh>
          {spec.dots.map((angle, dIdx) => (
            <mesh
              key={dIdx}
              position={[Math.cos(angle) * spec.radius, Math.sin(angle) * spec.radius, 0]}
            >
              <sphereGeometry args={[0.024, 12, 12]} />
              <meshBasicMaterial color="#E0F2FE" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Sleek glowing telemetry pulse bead gliding along the active orbital arc. */
function TelemetryPulseBead() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.034, 16, 16]} />
        <meshBasicMaterial color="#F0F9FF" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.38} />
      </mesh>
      <pointLight color="#38BDF8" intensity={1.8} distance={2.0} />
    </group>
  );
}

/** Optional GLB aircraft loader — only mounted if /models/aircraft.glb exists. */
function GlbAircraftModel() {
  const { scene } = useGLTF('/models/aircraft.glb');
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={0.18} />;
}

/** Cinematic GPU-rendered drifting volumetric night-cloud & sky-blue horizon backdrop (video-like ambient motion). */
function VolumetricSkyBackdrop() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05) * 0.35;
    }
  });

  return (
    <mesh position={[0, 0, -4.5]} scale={[18, 10, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        depthWrite={false}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec2 vUv;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = p * 2.05 + vec2(1.7, 9.2);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 uv = vUv;
            // Drifting high-altitude cloud layers moving left-to-right & diagonally
            float cloud1 = fbm(vec2(uv.x * 3.4 - uTime * 0.45, uv.y * 2.4 + uTime * 0.08));
            float cloud2 = fbm(vec2(uv.x * 5.6 - uTime * 0.85, uv.y * 3.6 - uTime * 0.12));
            float wisps = smoothstep(0.32, 0.82, cloud1 * 0.65 + cloud2 * 0.45);

            // Soft radial aviation sky glow behind the globe
            float dist = length((uv - vec2(0.52, 0.48)) * vec2(1.45, 1.0));
            float radial = smoothstep(0.95, 0.12, dist);

            // Subtle horizon light sweep
            float sweep = smoothstep(0.25, 0.0, abs(uv.y - (0.38 + sin(uTime * 0.6 + uv.x * 3.0) * 0.06)));

            vec3 baseDark = vec3(0.031, 0.043, 0.067);     // #080B11
            vec3 deepNavy = vec3(0.063, 0.106, 0.188);     // #101B30
            vec3 skyGlow  = vec3(0.220, 0.741, 0.973);     // #38BDF8

            vec3 col = mix(baseDark, deepNavy, wisps * 0.85 + radial * 0.35);
            col += skyGlow * wisps * radial * 0.22;
            col += skyGlow * sweep * wisps * 0.09;

            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/** Slow floating ambient star/particle field behind the globe. */
function StarField({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.2 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    pointsRef.current.rotation.y += delta * 0.014;
    pointsRef.current.rotation.x += delta * 0.004;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#7DD3FC"
        size={0.026}
        sizeAttenuation
        transparent
        opacity={0.48}
        depthWrite={false}
      />
    </points>
  );
}

interface GlobeSceneProps {
  activeRoute: GlobeRouteKey;
  hasGlb: boolean;
  reducedMotion: boolean;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

function GlobeScene({ activeRoute, hasGlb, reducedMotion, mouseRef }: GlobeSceneProps) {
  const earthTiltRef = useRef<THREE.Group>(null);
  const routeGroupRef = useRef<THREE.Group>(null);
  const pulseGroupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0.28);

  const basisMatrix = useMemo(() => new THREE.Matrix4(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    progressRef.current = 0.12;
  }, [activeRoute]);

  // Precompute sleek, thin QuadraticBezierCurve3 orbital flight arcs
  const routes = useMemo(() => {
    const origin = latLonToVec3(CITIES.zrh.lat, CITIES.zrh.lon, GLOBE_RADIUS * 1.008);

    return (Object.keys(ROUTE_SPECS) as GlobeRouteKey[]).map((key) => {
      const spec = ROUTE_SPECS[key];
      const destCity = CITIES[spec.dest];
      const destination = latLonToVec3(destCity.lat, destCity.lon, GLOBE_RADIUS * 1.008);

      const midDir = origin.clone().add(destination).multiplyScalar(0.5).normalize();
      const mid = midDir.clone().multiplyScalar(GLOBE_RADIUS + spec.arcHeight);

      const targetRotY = -Math.atan2(midDir.x, midDir.z);
      const targetRotX = Math.asin(THREE.MathUtils.clamp(midDir.y, -0.65, 0.65)) * 0.45;

      const curve = new THREE.QuadraticBezierCurve3(origin, mid, destination);
      const activeTube = new THREE.TubeGeometry(curve, 80, 0.008, 8, false);
      const dimTube = new THREE.TubeGeometry(curve, 64, 0.004, 6, false);

      return { key, origin, destination, curve, activeTube, dimTube, targetRotY, targetRotX };
    });
  }, []);

  const activeRouteObj = useMemo(
    () => routes.find((r) => r.key === activeRoute) ?? routes[0],
    [routes, activeRoute]
  );

  useEffect(() => {
    if (routeGroupRef.current) {
      routeGroupRef.current.rotation.y = activeRouteObj.targetRotY;
      routeGroupRef.current.rotation.x = activeRouteObj.targetRotX;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Gentle mouse-parallax tilt on the independently 360°-spinning Earth (never whipped backward!)
    if (earthTiltRef.current) {
      earthTiltRef.current.rotation.x = THREE.MathUtils.lerp(
        earthTiltRef.current.rotation.x,
        0.18 + mouseRef.current.y * 0.12,
        dt * 2.4
      );
      earthTiltRef.current.rotation.z = THREE.MathUtils.lerp(
        earthTiltRef.current.rotation.z,
        -0.12 + mouseRef.current.x * -0.06,
        dt * 2.4
      );
    }

    // Smoothly frame the active route arc in front of the camera
    if (routeGroupRef.current) {
      const driftY = Math.sin(state.clock.elapsedTime * 0.28) * 0.16;
      const driftX = Math.cos(state.clock.elapsedTime * 0.2) * 0.04;

      const targetY = activeRouteObj.targetRotY + driftY + mouseRef.current.x * 0.18;
      const targetX = activeRouteObj.targetRotX + driftX + mouseRef.current.y * 0.12;

      routeGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        routeGroupRef.current.rotation.y,
        targetY,
        dt * 2.2
      );
      routeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        routeGroupRef.current.rotation.x,
        targetX,
        dt * 2.2
      );
    }

    if (pulseGroupRef.current) {
      if (!reducedMotion) {
        progressRef.current = (progressRef.current + dt * 0.16) % 1;
      }
      const t = progressRef.current;
      const pos = activeRouteObj.curve.getPointAt(t);
      const tangent = activeRouteObj.curve.getTangentAt(t).normalize();

      pulseGroupRef.current.position.copy(pos);

      forwardVec.copy(tangent);
      upVec.copy(pos).normalize();
      rightVec.crossVectors(upVec, forwardVec).normalize();
      upVec.crossVectors(forwardVec, rightVec).normalize();

      basisMatrix.makeBasis(rightVec, upVec, forwardVec);
      pulseGroupRef.current.quaternion.setFromRotationMatrix(basisMatrix);
    }
  });

  return (
    <>
      {/* Studio Smoked-Glass Lighting (Upper-left silvery reflection + cool cyan rim) */}
      <ambientLight intensity={0.7} color="#94A3B8" />
      <directionalLight position={[-3.5, 4.2, 4.8]} intensity={2.2} color="#E2E8F0" />
      <directionalLight position={[4.5, -1.5, 3.0]} intensity={0.9} color="#38BDF8" />
      <pointLight position={[-2.5, 2.5, 4.0]} intensity={1.4} color="#F8FAFC" />

      <VolumetricSkyBackdrop />
      <StarField reducedMotion={reducedMotion} />

      {/* Independent Smooth 360° Rotating Earth + Outer Orbital Rings */}
      <group ref={earthTiltRef} position={[0.12, 0.22, 0]}>
        <Suspense fallback={<FallbackEarthSphere />}>
          <RealisticEarthSphere />
        </Suspense>

        {/* Atmospheric Sky-Blue Fresnel Rim */}
        <AtmosphereRim />

        {/* Sweeping Outer Orbital Corridor Rings */}
        <SweepingOrbitalRings reducedMotion={reducedMotion} />
      </group>

      {/* Independent Route Arcs Layer (switches smoothly without interrupting Earth's 360° spin) */}
      <group ref={routeGroupRef} position={[0.12, 0.22, 0]}>
        {/* ZRH Hub Waypoint */}
        <mesh position={routes[0].origin}>
          <sphereGeometry args={[0.036, 16, 16]} />
          <meshBasicMaterial color="#E0F2FE" />
        </mesh>

        {/* 3 Route Flight Arcs + Destination Waypoints */}
        {routes.map((route) => {
          const isActive = route.key === activeRoute;
          return (
            <group key={route.key}>
              <mesh geometry={isActive ? route.activeTube : route.dimTube}>
                <meshBasicMaterial
                  color={isActive ? '#38BDF8' : '#64748B'}
                  transparent
                  opacity={isActive ? 0.96 : 0.3}
                />
              </mesh>
              <mesh position={route.destination}>
                <sphereGeometry args={[isActive ? 0.038 : 0.022, 16, 16]} />
                <meshBasicMaterial
                  color={isActive ? '#E0F2FE' : '#64748B'}
                  transparent
                  opacity={isActive ? 1 : 0.45}
                />
              </mesh>
            </group>
          );
        })}

        {/* Active Route Telemetry Pulse (or real GLB model if provided) */}
        <group ref={pulseGroupRef}>
          {hasGlb ? (
            <Suspense fallback={<TelemetryPulseBead />}>
              <GlbAircraftModel />
            </Suspense>
          ) : (
            <TelemetryPulseBead />
          )}
        </group>
      </group>
    </>
  );
}

export default function GlobeStage({ activeRoute }: GlobeStageProps) {
  const [hasGlb, setHasGlb] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mouseRef.current.x = nx;
      mouseRef.current.y = ny;
      setParallax({
        x: nx * -20,
        y: ny * -14,
        rotX: ny * -9,
        rotY: nx * 11,
      });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/models/aircraft.glb', { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const contentType = res.headers.get('content-type') ?? '';
        if (res.ok && !contentType.includes('text/html')) {
          setHasGlb(true);
        }
      })
      .catch(() => {
        // Fallback to photorealistic jet + glowing telemetry pulse
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/videos/hero-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const contentType = res.headers.get('content-type') ?? '';
        if (res.ok && contentType.includes('video')) {
          setHasVideo(true);
        }
      })
      .catch(() => {
        // Use built-in WebGL volumetric sky + 3D globe backdrop
      });
    return () => {
      active = false;
    };
  }, []);

  const routeSpec = ROUTE_SPECS[activeRoute];

  // If the user drops a custom looping video into frontend/public/videos/hero-bg.mp4, play it full-bleed
  if (hasVideo) {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <video
          src="/videos/hero-bg.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(8,11,17,0.18) 0%, rgba(8,11,17,0.68) 70%, rgba(8,11,17,0.94) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080B11] via-[#080B11]/75 to-transparent" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Subtle radial sky-blue ambient glow behind the realistic 3D Earth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 52% 45%, rgba(56, 189, 248, 0.16) 0%, rgba(11, 18, 32, 0.5) 44%, rgba(8, 11, 17, 0.96) 78%)',
        }}
      />

      {/* Live Three.js Realistic Earth Globe + Sweeping Orbital Rings */}
      <Canvas
        camera={{ position: [0, 0.1, 6.0], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <GlobeScene
          activeRoute={activeRoute}
          hasGlb={hasGlb}
          reducedMotion={reducedMotion}
          mouseRef={mouseRef}
        />
      </Canvas>

      {/* Photorealistic Ascending Widebody Jet Foreground Layer */}
      {!hasGlb && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ perspective: '1100px' }}
        >
          {/* 1 & 5: Climb-In Entrance + Route Banking + 3D Perspective Mouse Tilt */}
          <motion.div
            initial={{ opacity: 0, x: 110, y: 65, scale: 0.9, rotate: -5 }}
            animate={{
              opacity: 1,
              x: routeSpec.jetShiftX + parallax.x,
              y: routeSpec.jetShiftY + parallax.y,
              scale: 1,
              rotate: routeSpec.jetRotate,
              rotateX: parallax.rotX,
              rotateY: parallax.rotY,
            }}
            transition={{
              opacity: { duration: 0.75, ease: 'easeOut' },
              scale: { duration: 0.9, ease: 'easeOut' },
              x: { type: 'spring', stiffness: 65, damping: 18 },
              y: { type: 'spring', stiffness: 65, damping: 18 },
              rotate: { type: 'spring', stiffness: 65, damping: 18 },
              rotateX: { type: 'spring', stiffness: 80, damping: 20 },
              rotateY: { type: 'spring', stiffness: 80, damping: 20 },
            }}
            style={{ transformStyle: 'preserve-3d' }}
            className="pointer-events-none"
          >
            {/* 2: Organic Air-Current Drift (Asynchronous Altitude, Surge & Pitch) */}
            <motion.div
              animate={{
                y: [-10, 8, -5, 10, -10],
                x: [-6, 7, 2, -6, -6],
                rotate: [-2.0, 1.6, -0.8, 2.0, -2.0],
              }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative w-[330px] sm:w-[420px] md:w-[480px] -translate-x-8 sm:-translate-x-16 -translate-y-12 sm:-translate-y-14 select-none"
            >
              <img
                src="/images/hero-jet-pro.png"
                alt="AeroHub Flagship Airliner"
                style={{
                  filter:
                    'contrast(1.06) brightness(0.95) drop-shadow(0 0 22px rgba(56,189,248,0.22)) drop-shadow(0 24px 36px rgba(0,0,0,0.85))',
                }}
                className="w-full h-auto block select-none"
              />

              {/* 3: Realistic Aviation Strobes, Anti-Collision Beacon & Engine Shimmer */}
              <>
                {/* Upper-Right Wingtip Double-Flash White/Cyan Strobe */}
                <motion.span
                  animate={{
                    opacity: [0, 0, 1, 0, 0.95, 0, 0, 0, 0, 0],
                    scale: [0.6, 0.6, 1.6, 0.7, 1.4, 0.6, 0.6, 0.6, 0.6, 0.6],
                  }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    times: [0, 0.08, 0.11, 0.14, 0.18, 0.22, 0.5, 0.75, 0.9, 1],
                  }}
                  className="absolute top-[29%] right-[7%] w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_14px_5px_rgba(186,230,253,0.95)]"
                />

                {/* Tail Fin Beacon Strobe */}
                <motion.span
                  animate={{
                    opacity: [0.15, 1, 0.15, 0.15],
                    scale: [0.8, 1.4, 0.8, 0.8],
                  }}
                  transition={{
                    duration: 2.0,
                    repeat: Infinity,
                    delay: 0.4,
                    ease: 'easeInOut',
                  }}
                  className="absolute top-[33%] right-[21%] w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_12px_4px_rgba(56,189,248,0.9)]"
                />

                {/* Lower Fuselage Red Anti-Collision Beacon */}
                <motion.span
                  animate={{
                    opacity: [0.1, 1, 0.1, 0.1],
                    scale: [0.75, 1.45, 0.75, 0.75],
                  }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    delay: 0.9,
                    ease: 'easeInOut',
                  }}
                  className="absolute top-[57%] left-[44%] w-2 h-2 rounded-full bg-red-400 shadow-[0_0_12px_4px_rgba(248,113,113,0.9)]"
                />

                {/* Subtle Engine Exhaust Heat Shimmer */}
                <motion.span
                  animate={{ opacity: [0.22, 0.45, 0.25, 0.4, 0.22] }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-[56%] left-[53%] w-10 h-3.5 -rotate-[16deg] rounded-full bg-gradient-to-r from-[#38BDF8]/55 to-transparent blur-[4px]"
                />
              </>
            </motion.div>
          </motion.div>
        </div>
      )}

      {/* Subtle bottom vignette so search bar stays crisp */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080B11] via-[#080B11]/75 to-transparent" />
    </div>
  );
}
