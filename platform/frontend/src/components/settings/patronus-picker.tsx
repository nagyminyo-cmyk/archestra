"use client";

import { useEffect, useRef, useState } from "react";
import { derivePatronusForm, isCorporealPatronus } from "sorting-hat-mcp";
import type { PatronusForm } from "sorting-hat-mcp";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface PatronusPickerProps {
  userId: string;
  className?: string;
}

/**
 * Patronus picker shown in user settings.
 * Displays the user's Patronus form with a canvas animation.
 * Form is deterministic from user_id via SHA-256.
 */
export function PatronusPicker({ userId, className }: PatronusPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [form, setForm] = useState<PatronusForm>("otter");
  const [corporeal, setCorporeal] = useState(false);

  useEffect(() => {
    const derived = derivePatronusForm(userId);
    setForm(derived);
    setCorporeal(isCorporealPatronus(derived));
  }, [userId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Simple animated representation of the Patronus form
    const ANIMAL_PATHS: Record<PatronusForm, { draw: (ctx: CanvasRenderingContext2D, x: number, y: number, t: number) => void }> = {
      stag: {
        draw: (ctx, x, y, t) => {
          const bounce = Math.sin(t / 300) * 3;
          ctx.beginPath();
          ctx.arc(x, y + bounce, 12, 0, Math.PI * 2);
          ctx.fillStyle = "#8B7355";
          ctx.fill();
          // Antlers
          ctx.strokeStyle = "#5C4033";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - 4, y - 8 + bounce);
          ctx.lineTo(x - 10, y - 18 + bounce);
          ctx.moveTo(x + 4, y - 8 + bounce);
          ctx.lineTo(x + 10, y - 18 + bounce);
          ctx.stroke();
        },
      },
      otter: {
        draw: (ctx, x, y, t) => {
          const swim = Math.sin(t / 200) * 5;
          ctx.beginPath();
          ctx.ellipse(x + swim, y, 14, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#8B6914";
          ctx.fill();
        },
      },
      // Fallback for all other forms
      doe: { draw: (ctx, x, y, t) => { const b = Math.sin(t/300)*3; ctx.beginPath(); ctx.arc(x, y+b, 10, 0, Math.PI*2); ctx.fillStyle="#9B7CB0"; ctx.fill(); } },
      hare: { draw: (ctx, x, y, t) => { const b = Math.sin(t/250)*4; ctx.beginPath(); ctx.ellipse(x, y+b, 10, 7, 0, 0, Math.PI*2); ctx.fillStyle="#7A7A7A"; ctx.fill(); } },
      cat: { draw: (ctx, x, y, t) => { const p = Math.sin(t/350)*6; ctx.beginPath(); ctx.arc(x+p, y, 9, 0, Math.PI*2); ctx.fillStyle="#4A4A4A"; ctx.fill(); } },
      dog: { draw: (ctx, x, y, t) => { const b = Math.sin(t/280)*3; ctx.beginPath(); ctx.arc(x, y+b, 11, 0, Math.PI*2); ctx.fillStyle="#C4956A"; ctx.fill(); } },
      swallow: { draw: (ctx, x, y, t) => { const fl = Math.sin(t/80)*8; ctx.beginPath(); ctx.ellipse(x, y, 8, 4, fl*0.05, 0, Math.PI*2); ctx.fillStyle="#2F4F4F"; ctx.fill(); } },
      ibis: { draw: (ctx, x, y, t) => { const w = Math.sin(t/120)*5; ctx.beginPath(); ctx.ellipse(x+w, y, 9, 5, 0, 0, Math.PI*2); ctx.fillStyle="#D2691E"; ctx.fill(); } },
      phoenix: { draw: (ctx, x, y, t) => { const f = Math.sin(t/100)*4; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI*2); const g = ctx.createRadialGradient(x,y,2,x,y,10); g.addColorStop(0,"#FF4500"); g.addColorStop(1,"#FF6B35"); ctx.fillStyle=g; ctx.fill(); } },
      wolf: { draw: (ctx, x, y, t) => { const l = Math.sin(t/320)*4; ctx.beginPath(); ctx.arc(x, y+l, 12, 0, Math.PI*2); ctx.fillStyle="#696969"; ctx.fill(); } },
      boar: { draw: (ctx, x, y, t) => { const b = Math.sin(t/400)*2; ctx.beginPath(); ctx.arc(x, y+b, 13, 0, Math.PI*2); ctx.fillStyle="#8B4513"; ctx.fill(); } },
      snake: { draw: (ctx, x, y, t) => { const s = Math.sin(t/200)*8; ctx.beginPath(); ctx.ellipse(x+s, y, 14, 5, 0, 0, Math.PI*2); ctx.fillStyle="#228B22"; ctx.fill(); } },
      eagle: { draw: (ctx, x, y, t) => { const fl = Math.sin(t/90)*6; ctx.beginPath(); ctx.arc(x+fl, y, 10, 0, Math.PI*2); ctx.fillStyle="#2F2F2F"; ctx.fill(); } },
      lion: { draw: (ctx, x, y, t) => { const b = Math.sin(t/380)*3; ctx.beginPath(); ctx.arc(x, y+b, 13, 0, Math.PI*2); ctx.fillStyle="#D4A017"; ctx.fill(); } },
      goose: { draw: (ctx, x, y, t) => { const sw = Math.sin(t/250)*5; ctx.beginPath(); ctx.ellipse(x+sw, y, 10, 6, 0, 0, Math.PI*2); ctx.fillStyle="#F5F5DC"; ctx.fill(); } },
      weasel: { draw: (ctx, x, y, t) => { const l = Math.sin(t/180)*7; ctx.beginPath(); ctx.ellipse(x+l, y, 12, 5, 0, 0, Math.PI*2); ctx.fillStyle="#8B4513"; ctx.fill(); } },
    };

    const drawer = ANIMAL_PATHS[form] || ANIMAL_PATHS.doe;

    function animate(timestamp: number) {
      ctx.clearRect(0, 0, 120, 80);
      drawer.draw(ctx, 60, 40, timestamp);
      animRef.current = requestAnimationFrame(animate);
    }

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [form]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium">Your Patronus</Label>
        <Badge variant={corporeal ? "default" : "secondary"}>
          {corporeal ? "Corporeal" : "Non-corporeal"}
        </Badge>
      </div>
      <canvas
        ref={canvasRef}
        width={120}
        height={80}
        className="rounded-lg border bg-slate-50 dark:bg-slate-900"
      />
      <p className="text-sm text-muted-foreground capitalize">{form}</p>
    </div>
  );
}