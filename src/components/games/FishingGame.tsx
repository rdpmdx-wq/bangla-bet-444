import React, { useState, useEffect, useRef } from 'react';
import { Crosshair, Plus, Minus, Volume2, VolumeX, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/audio';

interface Fish {
  id: number;
  type: string;
  nameBn: string;
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  health: number;
  maxHealth: number;
  multiplier: number;
  color: string;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  power: number;
}

interface CoinEffect {
  x: number;
  y: number;
  text: string;
  life: number;
}

export const FishingGame: React.FC = () => {
  const { user, recordBet, recordWin, isSoundMuted, toggleSound } = useApp();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cannonPower, setCannonPower] = useState<number>(5);
  const [cannonAngle, setCannonAngle] = useState<number>(0);
  const [totalFishCaught, setTotalFishCaught] = useState<number>(0);

  const fishesRef = useRef<Fish[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const coinEffectsRef = useRef<CoinEffect[]>([]);
  const animRef = useRef<number | null>(null);

  // Initialize Sea Creatures
  useEffect(() => {
    const fishTypes = [
      { type: 'clownfish', nameBn: 'ক্লাউন ফিশ', emoji: '🐠', multiplier: 2, size: 24, health: 1, color: '#FFA500' },
      { type: 'jellyfish', nameBn: 'জেলিফিশ', emoji: '🪼', multiplier: 5, size: 30, health: 2, color: '#E066FF' },
      { type: 'turtle', nameBn: 'লাকি কচ্ছপ', emoji: '🐢', multiplier: 15, size: 36, health: 4, color: '#00E676' },
      { type: 'shark', nameBn: 'গ্রেট শার্ক', emoji: '🦈', multiplier: 40, size: 48, health: 8, color: '#00BFFF' },
      { type: 'dragon', nameBn: 'গোল্ডেন ড্রাগন', emoji: '🐲', multiplier: 150, size: 64, health: 15, color: '#FFD700' }
    ];

    const fishes: Fish[] = [];
    for (let i = 0; i < 14; i++) {
      const ft = fishTypes[Math.floor(Math.random() * (i < 2 ? 5 : 3))];
      const goingRight = Math.random() > 0.5;
      fishes.push({
        id: Math.random(),
        type: ft.type,
        nameBn: ft.nameBn,
        emoji: ft.emoji,
        x: goingRight ? -50 - Math.random() * 200 : 850 + Math.random() * 200,
        y: 60 + Math.random() * 260,
        vx: (goingRight ? 1 : -1) * (0.8 + Math.random() * 1.2),
        vy: (Math.random() - 0.5) * 0.4,
        size: ft.size,
        health: ft.health,
        maxHealth: ft.health,
        multiplier: ft.multiplier,
        color: ft.color
      });
    }
    fishesRef.current = fishes;
  }, []);

  // Main Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      const w = canvas.width;
      const h = canvas.height;

      // Draw Underwater Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#04161f');
      bgGrad.addColorStop(0.5, '#062d3e');
      bgGrad.addColorStop(1, '#021219');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Light caustic rays
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.04)';
      ctx.lineWidth = 40;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(100 + i * 180, 0);
        ctx.lineTo(50 + i * 160, h);
        ctx.stroke();
      }

      // Update & Draw Fishes
      const fishes = fishesRef.current;
      fishes.forEach(fish => {
        fish.x += fish.vx;
        fish.y += fish.vy;

        // Wrap around boundaries
        if (fish.vx > 0 && fish.x > w + 80) fish.x = -80;
        if (fish.vx < 0 && fish.x < -80) fish.x = w + 80;
        if (fish.y < 40 || fish.y > h - 80) fish.vy = -fish.vy;

        // Draw Fish Body
        ctx.save();
        ctx.translate(fish.x, fish.y);
        if (fish.vx < 0) ctx.scale(-1, 1);

        ctx.font = `${fish.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fish.emoji, 0, 0);

        // Health bar for boss creatures
        if (fish.maxHealth > 2) {
          const hpWidth = 40;
          const hpPercent = fish.health / fish.maxHealth;
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(-hpWidth / 2, -fish.size / 2 - 8, hpWidth, 4);
          ctx.fillStyle = fish.color;
          ctx.fillRect(-hpWidth / 2, -fish.size / 2 - 8, hpWidth * hpPercent, 4);
        }

        ctx.restore();
      });

      // Update & Draw Bullets
      const bullets = bulletsRef.current;
      for (let bIdx = bullets.length - 1; bIdx >= 0; bIdx--) {
        const bullet = bullets[bIdx];
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        // Draw Plasma Bullet
        ctx.fillStyle = '#00E676';
        ctx.shadowColor = '#00E676';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Check collision with fishes
        let bulletRemoved = false;
        for (let fIdx = 0; fIdx < fishes.length; fIdx++) {
          const f = fishes[fIdx];
          const dist = Math.hypot(bullet.x - f.x, bullet.y - f.y);
          if (dist < f.size * 0.6) {
            // Hit!
            f.health -= 1;
            bulletRemoved = true;

            if (f.health <= 0) {
              // Fish Captured!
              const winAmount = bullet.power * f.multiplier;
              sound.playFishCatch();
              recordWin('fishing-ocean-hunt', 'মেগা ওশান ফিশিং', 'fishing', bullet.power, winAmount, f.multiplier, `${f.nameBn} শিকার`);
              setTotalFishCaught(prev => prev + 1);

              // Add coin splash text effect
              coinEffectsRef.current.push({
                x: f.x,
                y: f.y,
                text: `+৳${winAmount} (${f.multiplier}x)`,
                life: 35
              });

              // Respawn Fish
              f.health = f.maxHealth;
              f.x = f.vx > 0 ? -60 : w + 60;
              f.y = 60 + Math.random() * (h - 140);
            }
            break;
          }
        }

        // Out of bounds or hit
        if (bulletRemoved || bullet.x < 0 || bullet.x > w || bullet.y < 0) {
          bullets.splice(bIdx, 1);
        }
      }

      // Draw Floating Coin Effects
      const coinEffects = coinEffectsRef.current;
      for (let cIdx = coinEffects.length - 1; cIdx >= 0; cIdx--) {
        const ce = coinEffects[cIdx];
        ce.y -= 1.2;
        ce.life -= 1;

        ctx.font = 'bold 15px monospace';
        ctx.fillStyle = '#FFC857';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'center';
        ctx.fillText(ce.text, ce.x, ce.y);
        ctx.shadowBlur = 0;

        if (ce.life <= 0) {
          coinEffects.splice(cIdx, 1);
        }
      }

      // Draw Cannon Turret at Bottom Center
      const cannonX = w / 2;
      const cannonY = h - 15;

      ctx.save();
      ctx.translate(cannonX, cannonY);
      ctx.rotate(cannonAngle);

      // Barrel
      ctx.fillStyle = '#10221A';
      ctx.strokeStyle = '#00E676';
      ctx.lineWidth = 3;
      ctx.fillRect(-8, -35, 16, 35);
      ctx.strokeRect(-8, -35, 16, 35);

      // Muzzle Glow
      ctx.fillStyle = '#00E676';
      ctx.beginPath();
      ctx.arc(0, -35, 7, 0, Math.PI * 2);
      ctx.fill();

      // Base
      ctx.restore();
      ctx.fillStyle = '#FFC857';
      ctx.beginPath();
      ctx.arc(cannonX, cannonY, 22, 0, Math.PI * 2);
      ctx.fill();

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [cannonAngle, recordWin]);

  // Handle Mouse Aim
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const cannonX = canvas.width / 2;
    const cannonY = canvas.height - 15;

    const angle = Math.atan2(mouseY - cannonY, mouseX - cannonX) + Math.PI / 2;
    setCannonAngle(angle);
  };

  // Shoot Laser Bullet
  const handleShoot = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (cannonPower > user.balance) {
      alert('অপর্যাপ্ত ব্যালেন্স! কামানের পাওয়ারের জন্য রিচার্জ করুন।');
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const cannonX = canvas.width / 2;
    const cannonY = canvas.height - 15;

    // Deduct bet from ledger
    const betRes = recordBet('fishing-ocean-hunt', 'মেগা ওশান ফিশিং', 'fishing', cannonPower, `লেজার শট (পাওয়ার ৳${cannonPower})`);
    if (!betRes.success) return;

    sound.playLaserShot();

    // Direction vector
    const dx = mouseX - cannonX;
    const dy = mouseY - cannonY;
    const mag = Math.hypot(dx, dy);
    const speed = 12;

    bulletsRef.current.push({
      x: cannonX,
      y: cannonY - 30,
      vx: (dx / mag) * speed,
      vy: (dy / mag) * speed,
      power: cannonPower
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-2 sm:px-4 py-4">
      <div className="rounded-3xl bg-[#07110D] border-4 border-emerald-500/50 p-4 sm:p-6 shadow-2xl">
        {/* Game Title & Stats */}
        <div className="flex items-center justify-between border-b border-emerald-900/60 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🔱</span>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#00E676]">
                MEGA OCEAN FISHING HUNTER
              </h2>
              <p className="text-xs text-slate-300">
                স্ক্রিনে ক্লিক করে মাছ শিকার করুন • ড্রাগন বস ১৫০x মাল্টিপ্লায়ার!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#10221A] px-3 py-1 rounded-xl border border-emerald-900 text-right">
              <span className="text-[10px] text-slate-400 block">মোট শিকার</span>
              <span className="text-sm font-mono font-bold text-[#FFC857]">
                {totalFishCaught} টি
              </span>
            </div>
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl bg-[#10221A] text-emerald-400 border border-emerald-900"
            >
              {isSoundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>

        {/* Interactive Ocean Canvas */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/30 shadow-inner bg-black cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={800}
            height={420}
            onMouseMove={handleMouseMove}
            onClick={handleShoot}
            className="w-full h-[360px] sm:h-[420px] object-cover"
          />
        </div>

        {/* Cannon Power Adjuster */}
        <div className="mt-4 bg-[#10221A] p-3 rounded-2xl border border-emerald-900/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300">কামানের পাওয়ার:</span>
            <div className="flex items-center gap-1.5">
              {[2, 5, 10, 20, 50, 100].map(val => (
                <button
                  key={val}
                  onClick={() => { sound.playClick(); setCannonPower(val); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    cannonPower === val
                      ? 'bg-[#00E676] text-black shadow-md shadow-emerald-500/20'
                      : 'bg-[#0C1913] text-emerald-300 hover:bg-emerald-950 border border-emerald-900'
                  }`}
                >
                  ৳{val}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-amber-300 font-semibold">
            প্রতিটি ক্লিকে কামান থেকে লেজার ফায়ার হবে!
          </div>
        </div>
      </div>
    </div>
  );
};
