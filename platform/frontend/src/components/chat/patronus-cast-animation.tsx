"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface PatronusCastAnimationProps {
  trigger: boolean;
  onComplete?: () => void;
  className?: string;
}

/**
 * Firefly/sparkle particle animation triggered when patronus.cast() resolves.
 * Renders an array of glowing particles that radiate outward from the center.
 */
export function PatronusCastAnimation({
  trigger,
  onComplete,
  className,
}: PatronusCastAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!trigger) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      radius: number;
      hue: number;
    }> = [];

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Spawn particles
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 60 + Math.random() * 40,
        radius: 2 + Math.random() * 3,
        hue: 45 + Math.random() * 20, // yellow-gold range
      });
    }

    let running = true;
    let frameCount = 0;

    function animate() {
      if (!running) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      frameCount++;
      let alive = false;

      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02; // gentle gravity
        p.vx *= 0.98; // drag
        p.life -= 1 / p.maxLife;

        const alpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * alpha, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha})`;
        ctx.fill();

        // Glow
        ctx.shadowColor = `hsla(${p.hue}, 90%, 70%, ${alpha})`;
        ctx.shadowBlur = 8;
      }

      if (!alive || frameCount > 120) {
        running = false;
        onComplete?.();
        return;
      }

      animRef.current = requestAnimationFrame(animate);
    }

    animRef.current = requestAnimationFrame(animate);
    return () => {
      running = false;
      cancelAnimationFrame(animRef.current);
    };
  }, [trigger, onComplete]);

  if (!trigger) return null;

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={200}
      className={cn("absolute inset-0 w-full h-full pointer-events-none", className)}
      aria-hidden="true"
    />
  );
}