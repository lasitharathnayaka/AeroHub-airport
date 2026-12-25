import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Cinematic live night runway backdrop for AuthPage.
 * - Automatically plays `/videos/runway-bg.mp4` if placed in `frontend/public/videos/`.
 * - Otherwise renders a smooth 60fps perspective runway lighting & sequenced approach strobe
 *   canvas with a gently climbing flagship AeroHub airliner (`hero-jet-pro.png`).
 */
export default function AuthRunwayStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasVideo, setHasVideo] = useState<boolean>(true);

  // 60fps perspective night runway lights + sequenced approach "rabbit" strobes + mist particles
  useEffect(() => {
    if (hasVideo) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Subtle atmospheric stars / mist particles
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 62) / 100,
      r: 0.7 + (i % 3) * 0.5,
      speed: 0.00018 + (i % 4) * 0.00008,
      phase: i * 0.9,
    }));

    const draw = (now: number) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Horizon & vanishing point
      const vx = width * 0.52;
      const vy = height * 0.56;

      // Subtle atmospheric horizon glow
      const horizonGlow = ctx.createRadialGradient(vx, vy, 10, vx, vy, width * 0.75);
      horizonGlow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      horizonGlow.addColorStop(0.45, 'rgba(14, 165, 233, 0.07)');
      horizonGlow.addColorStop(1, 'rgba(8, 11, 17, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // Slow drifting upper-sky stars / beacons
      for (const p of particles) {
        const px = ((p.x + t * p.speed) % 1) * width;
        const py = p.y * height;
        const alpha = 0.25 + 0.35 * Math.sin(t * 1.4 + p.phase);
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Runway asphalt trapezoid with subtle wet reflection
      const nearHalfW = width * 0.48;
      const farHalfW = width * 0.035;
      const bottomY = height * 1.02;

      const runwayGrad = ctx.createLinearGradient(vx, vy, vx, bottomY);
      runwayGrad.addColorStop(0, 'rgba(15, 23, 42, 0.2)');
      runwayGrad.addColorStop(0.5, 'rgba(11, 18, 32, 0.75)');
      runwayGrad.addColorStop(1, 'rgba(6, 10, 18, 0.96)');
      ctx.fillStyle = runwayGrad;
      ctx.beginPath();
      ctx.moveTo(vx - farHalfW, vy);
      ctx.lineTo(vx + farHalfW, vy);
      ctx.lineTo(vx + nearHalfW, bottomY);
      ctx.lineTo(vx - nearHalfW, bottomY);
      ctx.closePath();
      ctx.fill();

      // Perspective runway edge & centerline lights racing smoothly toward viewer
      const numLights = 16;
      const speed = 0.62; // lights per second
      const rabbitPos = (t * 2.1) % 1; // ALSF-2 sequenced approach flash

      for (let i = 0; i < numLights; i++) {
        // Exponential depth z in [0.02..1] for realistic 3D foreshortening
        const raw = ((i / numLights) + ((t * speed) % 1)) % 1;
        const z = Math.pow(raw, 2.35);
        const y = vy + (bottomY - vy) * z;
        const halfW = farHalfW + (nearHalfW - farHalfW) * z;
        const radius = 1.2 + z * 3.4;
        const alpha = Math.min(1, 0.15 + z * 0.95);

        // Left & Right Runway Edge Lights (sky-blue / warm amber near threshold)
        const edgeColor = z > 0.7 ? '251, 191, 36' : '56, 189, 248';
        for (const side of [-1, 1]) {
          const lx = vx + side * halfW;
          const glow = ctx.createRadialGradient(lx, y, 0, lx, y, radius * 5.2);
          glow.addColorStop(0, `rgba(${edgeColor}, ${(alpha * 0.95).toFixed(3)})`);
          glow.addColorStop(0.35, `rgba(${edgeColor}, ${(alpha * 0.35).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${edgeColor}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx, y, radius * 5.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(lx, y, radius * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }

        // Centerline sequenced strobe light
        const distToRabbit = Math.abs(raw - rabbitPos);
        const isFlash = distToRabbit < 0.055;
        const cRadius = isFlash ? radius * 2.2 : radius * 0.9;
        const cAlpha = isFlash ? 1 : alpha * 0.55;
        const cGlow = ctx.createRadialGradient(vx, y, 0, vx, y, cRadius * 5);
        cGlow.addColorStop(0, `rgba(224, 242, 254, ${cAlpha.toFixed(3)})`);
        cGlow.addColorStop(0.4, `rgba(56, 189, 248, ${(cAlpha * 0.45).toFixed(3)})`);
        cGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = cGlow;
        ctx.beginPath();
        ctx.arc(vx, y, cRadius * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle threshold piano-key markings near horizon
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx, bottomY);
      ctx.stroke();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [hasVideo]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {hasVideo ? (
        <video
          src="/videos/runway-bg.mp4"
          autoPlay
          muted
          loop
          playsInline
          onError={() => setHasVideo(false)}
          className="w-full h-full object-cover object-[center_72%] scale-[1.02] opacity-90"
        />
      ) : (
        <>
          {/* Slow Ken Burns night terminal ambience behind the runway */}
          <motion.img
            src="/images/auth-terminal-night.jpg"
            alt="AeroHub Runway Night Backdrop"
            initial={{ scale: 1.06, x: 0 }}
            animate={{ scale: [1.06, 1.12, 1.06], x: [0, -14, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="w-full h-full object-cover object-center opacity-35"
          />

          {/* 60fps Perspective Runway & Approach Lights Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-75" />
        </>
      )}

      {/* Atmospheric vignette gradient keeping text crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080B11]/80 via-transparent via-45% to-[#080B11]/95" />
    </div>
  );
}
