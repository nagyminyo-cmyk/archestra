"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface GoldenSnitchLoaderProps {
  className?: string;
}

/**
 * Golden Snitch animated loader for Gryffindor-sorted tool calls.
 * Renders a golden snitch with animated hovering + wing flapping at 60fps.
 * Replace the default spinner in compact-tool-call.tsx when house === "Gryffindor".
 */
export function GoldenSnitchLoader({ className }: GoldenSnitchLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const wingAngleRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let running = true;

    function drawSnitch(x: number, y: number, wingAngle: number) {
      // Clear
      ctx.clearRect(0, 0, 80, 80);

      // Wings (golden, leaf-shaped)
      const wingY = y;
      const wingSpan = 28;

      // Left wing
      ctx.save();
      ctx.translate(x - 4, wingY);
      ctx.rotate(-wingAngle);
      ctx.beginPath();
      ctx.ellipse(-wingSpan / 2, 0, wingSpan / 2, 6, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = "#DAA520";
      ctx.fill();
      ctx.strokeStyle = "#B8860B";
      ctx.lineWidth = 0.5;
      ctx.stroke();
      ctx.restore();

      // Right wing
      ctx.save();
      ctx.translate(x + 4, wingY);
      ctx.rotate(wingAngle);
      ctx.beginPath();
      ctx.ellipse(wingSpan / 2, 0, wingSpan / 2, 6, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = "#DAA520";
      ctx.fill();
      ctx.strokeStyle = "#B8860B";
      ctx.lineWidth = 0.5;
      ctx.stroke();
      ctx.restore();

      // Body (golden ball)
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      const bodyGrad = ctx.createRadialGradient(x - 1, y - 1, 1, x, y, 5);
      bodyGrad.addColorStop(0, "#FFE066");
      bodyGrad.addColorStop(1, "#DAA520");
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Wings detail lines
      ctx.strokeStyle = "#B8860B";
      ctx.lineWidth = 0.3;
    }

    function animate(timestamp: number) {
      if (!running) return;

      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Hover oscillation
      const hoverY = 40 + Math.sin(timestamp / 400) * 4;
      const x = 40;

      // Wing flapping (fast, ~20Hz)
      wingAngleRef.current = Math.sin(timestamp / 50) * 0.6;

      drawSnitch(x, hoverY, wingAngleRef.current);

      animRef.current = requestAnimationFrame(animate);
    }

    lastTimeRef.current = performance.now();
    animRef.current = requestAnimationFrame(animate);

    return () => {
      running = false;
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={80}
      height={80}
      className={cn("w-20 h-20", className)}
      aria-label="Golden Snitch loading animation"
    />
  );
}