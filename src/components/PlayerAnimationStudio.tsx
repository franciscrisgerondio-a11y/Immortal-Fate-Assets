import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FlipHorizontal, Play, Sparkles, UserCheck } from 'lucide-react';
import {
  getCharacterById,
  isPlayerProtagonist,
  PLAYER_CHARACTERS,
  PlayerProtagonist,
} from '../data/characters';
import { downloadDataUrl, exportImageAsPng } from '../data/assets';
import {
  CharacterSpriteBundle,
  drawAnimatedCharacter,
  loadCharacterSpriteBundle,
  SPRITE_ANIMATIONS,
  SpriteAnimState,
} from '../utils/spriteAnimator';
import { retroAudio } from '../utils/sound';

interface PlayerAnimationStudioProps {
  heroId: string;
  onSelectHeroId: (id: string) => void;
}

type StageSurface = 'bamboo' | 'crypt' | 'guide';

export const PlayerAnimationStudio: React.FC<PlayerAnimationStudioProps> = ({
  heroId,
  onSelectHeroId,
}) => {
  const [animState, setAnimState] = useState<SpriteAnimState>('idle');
  const [facingRight, setFacingRight] = useState<boolean>(true);
  const [slowMo, setSlowMo] = useState<boolean>(false);
  const [surface, setSurface] = useState<StageSurface>('bamboo');
  const [bundle, setBundle] = useState<CharacterSpriteBundle | null>(null);
  const [maleBundle, setMaleBundle] = useState<CharacterSpriteBundle | null>(null);
  const [femaleBundle, setFemaleBundle] = useState<CharacterSpriteBundle | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animStartRef = useRef<number>(performance.now());
  const stateRef = useRef<SpriteAnimState>(animState);

  const activeChar = useMemo(() => getCharacterById(heroId), [heroId]);
  const activePlayerMeta: PlayerProtagonist | null = isPlayerProtagonist(activeChar)
    ? activeChar
    : null;
  const activeAnimMeta =
    SPRITE_ANIMATIONS.find((a) => a.id === animState) ?? SPRITE_ANIMATIONS[0];

  // Preload both unique player character bundles so their stripped portraits & 4 poses are ready
  useEffect(() => {
    loadCharacterSpriteBundle(PLAYER_CHARACTERS[0].src, PLAYER_CHARACTERS[0].actionSheetSrc)
      .then(setMaleBundle)
      .catch(() => {});
    loadCharacterSpriteBundle(PLAYER_CHARACTERS[1].src, PLAYER_CHARACTERS[1].actionSheetSrc)
      .then(setFemaleBundle)
      .catch(() => {});
  }, []);

  // Load active character bundle (works for P001, P002, and all 512 roster sprites)
  useEffect(() => {
    let cancelled = false;
    const sheetSrc = isPlayerProtagonist(activeChar) ? activeChar.actionSheetSrc : undefined;
    loadCharacterSpriteBundle(activeChar.src, sheetSrc)
      .then((b) => {
        if (!cancelled) setBundle(b);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeChar]);

  const triggerAnimation = (nextState: SpriteAnimState) => {
    stateRef.current = nextState;
    setAnimState(nextState);
    animStartRef.current = performance.now();

    if (nextState === 'attack') retroAudio.slash();
    else if (nextState === 'skill') retroAudio.azureSkill();
    else if (nextState === 'heal') retroAudio.heal();
    else if (nextState === 'hit') retroAudio.hit();
    else if (nextState === 'victory') retroAudio.victory();
    else retroAudio.click();
  };

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Draw grounded stage floor
          const groundY = Math.round(h * 0.8);
          if (surface === 'bamboo') {
            const sky = ctx.createLinearGradient(0, 0, 0, groundY);
            sky.addColorStop(0, '#1D2B27');
            sky.addColorStop(1, '#2B3E34');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, groundY);

            const turf = ctx.createLinearGradient(0, groundY, 0, h);
            turf.addColorStop(0, '#5A7856');
            turf.addColorStop(1, '#3D563B');
            ctx.fillStyle = turf;
            ctx.fillRect(0, groundY, w, h - groundY);

            ctx.fillStyle = 'rgba(20, 28, 24, 0.45)';
            ctx.fillRect(0, groundY - 2, w, 3);
          } else if (surface === 'crypt') {
            const wall = ctx.createLinearGradient(0, 0, 0, groundY);
            wall.addColorStop(0, '#11181E');
            wall.addColorStop(1, '#1E2A32');
            ctx.fillStyle = wall;
            ctx.fillRect(0, 0, w, groundY);

            const slate = ctx.createLinearGradient(0, groundY, 0, h);
            slate.addColorStop(0, '#3B444A');
            slate.addColorStop(1, '#262D32');
            ctx.fillStyle = slate;
            ctx.fillRect(0, groundY, w, h - groundY);

            ctx.strokeStyle = 'rgba(94, 234, 212, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, groundY);
            ctx.lineTo(w, groundY);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#0D1316';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = 1;
            for (let gx = 40; gx < w; gx += 40) {
              ctx.beginPath();
              ctx.moveTo(gx, 0);
              ctx.lineTo(gx, h);
              ctx.stroke();
            }
            for (let gy = 40; gy < h; gy += 40) {
              ctx.beginPath();
              ctx.moveTo(0, gy);
              ctx.lineTo(w, gy);
              ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(40, groundY);
            ctx.lineTo(w - 40, groundY);
            ctx.stroke();
          }

          if (bundle) {
            const rawElapsed = (now - animStartRef.current) * (slowMo ? 0.5 : 1);
            const meta =
              SPRITE_ANIMATIONS.find((a) => a.id === stateRef.current) ?? SPRITE_ANIMATIONS[0];

            // Auto-return non-looping combat animations back to idle cleanly after short hold
            if (!meta.loop && rawElapsed > meta.durationMs + 420 && stateRef.current !== 'defeat') {
              stateRef.current = 'idle';
              setAnimState('idle');
              animStartRef.current = now;
            }

            drawAnimatedCharacter(ctx, bundle, {
              state: stateRef.current,
              elapsedMs: rawElapsed,
              anchorX: Math.round(w * 0.5),
              footY: groundY,
              targetHeight: Math.round(h * 0.62),
              facingRight,
            });
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [bundle, facingRight, slowMo, surface]);

  const movementAnims = SPRITE_ANIMATIONS.filter((a) => a.category === 'Movement');
  const combatAnims = SPRITE_ANIMATIONS.filter((a) => a.category === 'Combat');

  const activeSheetPoses = useMemo(() => {
    const targetBundle =
      activeChar.id === 'P001' ? maleBundle : activeChar.id === 'P002' ? femaleBundle : null;
    if (!targetBundle) return null;
    return [
      { label: 'Walk Stride', state: 'walk' as SpriteAnimState, frame: targetBundle.walk },
      { label: 'Jian Slash', state: 'attack' as SpriteAnimState, frame: targetBundle.attack },
      { label: 'Sword Qi Cast', state: 'skill' as SpriteAnimState, frame: targetBundle.skill },
      { label: 'Qi Guard', state: 'guard' as SpriteAnimState, frame: targetBundle.guard },
    ];
  }, [activeChar.id, maleBundle, femaleBundle]);

  return (
    <section id="protagonists" className="mx-auto max-w-[1280px] px-6 py-14 border-t border-white/8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-teal-400 mb-2">
            Unique Player Designs & Full Sprite Animation Kit
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            Player Protagonists & Animation Studio
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Play as the dedicated Male or Female Azure Sword Chronicles protagonist—crafted in the
            same Gongbi ink-wash style with dedicated 4-pose action sheets—and inspect every
            grounded movement and combat animation across all characters.
          </p>
        </div>
      </div>

      {/* Top Row: Male & Female Unique Player Character Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {PLAYER_CHARACTERS.map((player) => {
          const isSelected = heroId === player.id;
          const previewBundle = player.id === 'P001' ? maleBundle : femaleBundle;
          return (
            <div
              key={player.id}
              className={`rounded-xl border p-5 transition-colors flex flex-col sm:flex-row gap-5 items-stretch ${
                isSelected
                  ? 'bg-[#132024] border-teal-400/60'
                  : 'bg-[#121A1E] border-white/8 hover:border-white/20'
              }`}
            >
              {/* Stripped transparent Gongbi sprite rendered on warm Xuan paper */}
              <div className="sm:w-44 shrink-0 aspect-square rounded-lg bg-[#EAE4D3] border border-white/15 p-3 flex items-center justify-center relative">
                {previewBundle ? (
                  <StrippedFrameCanvas frame={previewBundle.idle} alt={player.name} />
                ) : (
                  <img
                    src={player.src}
                    alt={player.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain ink-render"
                  />
                )}
                <span className="absolute top-2 left-2.5 text-[10px] font-mono font-semibold text-stone-700">
                  {player.id}
                </span>
              </div>

              <div className="flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-slate-50">{player.name}</h3>
                    <span className="text-xs font-mono text-teal-300">{player.gender} Hero</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{player.epithet}</p>
                  <p className="mt-3 text-xs text-slate-300 leading-relaxed">{player.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span>Weapon: {player.weapon}</span>
                    <span aria-hidden="true">·</span>
                    <span>Skill: {player.signatureSkill}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      onSelectHeroId(player.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-400 text-slate-950'
                        : 'bg-[#1A2429] hover:bg-slate-700 text-slate-100 border border-white/10'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {isSelected ? 'Active Player' : `Play as ${player.gender} Hero`}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      if (previewBundle) {
                        downloadDataUrl(
                          previewBundle.idle.canvas.toDataURL('image/png'),
                          `azure-sword-${player.id.toLowerCase()}-transparent.png`
                        );
                      } else {
                        exportImageAsPng(player.src, `azure-sword-${player.id.toLowerCase()}.png`);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D1316] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Transparent PNG
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      exportImageAsPng(
                        player.actionSheetSrc,
                        `azure-sword-${player.id.toLowerCase()}-action-sheet.png`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D1316] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Action Sheet
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Row: Live Grounded Animation Stage + Trigger Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Grounded Canvas Stage */}
        <div className="lg:col-span-7 bg-[#121A1E] border border-white/8 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/8 bg-[#0E1518]">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-slate-100">{activeChar.title}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-teal-300 font-medium">{activeAnimMeta.label}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-1 bg-[#0B1012] p-1 rounded-md border border-white/8">
                {(['bamboo', 'crypt', 'guide'] as StageSurface[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      setSurface(s);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      surface === s
                        ? 'bg-teal-400 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {s === 'bamboo' ? 'Grove' : s === 'crypt' ? 'Crypt' : 'Floor Line'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setFacingRight((f) => !f);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0B1012] hover:bg-slate-800 border border-white/8 text-[11px] font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
                {facingRight ? 'Right' : 'Left'}
              </button>

              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setSlowMo((v) => !v);
                }}
                className={`px-2.5 py-1.5 rounded-md border text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  slowMo
                    ? 'bg-amber-400/20 border-amber-400/40 text-amber-200'
                    : 'bg-[#0B1012] border-white/8 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {slowMo ? '0.5× Slow' : '1.0× Speed'}
              </button>
            </div>
          </div>

          <div className="p-4 bg-[#0A0F12]">
            <canvas
              ref={canvasRef}
              width={640}
              height={340}
              className="w-full h-auto block rounded-lg border border-white/10 ink-render"
            />
          </div>

          <div className="px-4 py-3 border-t border-white/8 bg-[#0E1518] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>{activeAnimMeta.description}</span>
            <span className="font-mono tabular-nums text-slate-300">
              {activeAnimMeta.durationMs}ms · {activeAnimMeta.loop ? 'Loop' : 'One-Shot'}
            </span>
          </div>
        </div>

        {/* Right: All 10 Movement & Combat Trigger Controls + Action Sheet Frames */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-[#121A1E] border border-white/8 rounded-xl p-5">
            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-200 mb-2.5">Movement Animations</p>
              <div className="grid grid-cols-3 gap-2">
                {movementAnims.map((anim) => {
                  const active = animState === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => triggerAnimation(anim.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-teal-400 text-slate-950 border-teal-400 font-semibold'
                          : 'bg-[#0D1316] hover:bg-slate-800 border-white/8 text-slate-200'
                      }`}
                    >
                      <Play className="h-3 w-3 shrink-0" />
                      <span className="truncate">{anim.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-white/8">
              <p className="text-xs font-semibold text-slate-200 mb-2.5">Combat Animations</p>
              <div className="grid grid-cols-2 gap-2">
                {combatAnims.map((anim) => {
                  const active = animState === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => triggerAnimation(anim.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-teal-400 text-slate-950 border-teal-400 font-semibold'
                          : 'bg-[#0D1316] hover:bg-slate-800 border-white/8 text-slate-200'
                      }`}
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span className="truncate">{anim.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activePlayerMeta && activeSheetPoses && (
            <div className="bg-[#121A1E] border border-white/8 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-100">
                  {activePlayerMeta.name} — 4-Pose Action Sheet
                </h3>
                <span className="text-[11px] font-mono text-teal-300">Auto-Sliced</span>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {activeSheetPoses.map((pose) => (
                  <button
                    key={pose.label}
                    type="button"
                    onClick={() => triggerAnimation(pose.state)}
                    className="group flex flex-col items-center gap-1.5 p-2 rounded-lg bg-[#0D1316] hover:border-teal-400/50 border border-white/8 transition-colors cursor-pointer"
                  >
                    <div className="w-full aspect-square rounded bg-[#EAE4D3] p-1 flex items-center justify-center">
                      {pose.frame ? (
                        <StrippedFrameCanvas frame={pose.frame} alt={pose.label} />
                      ) : (
                        <span className="text-[10px] text-stone-500">...</span>
                      )}
                    </div>
                    <span className="text-[10px] font-medium text-slate-300 group-hover:text-teal-300 truncate w-full text-center">
                      {pose.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const StrippedFrameCanvas: React.FC<{
  frame: CharacterSpriteBundle['idle'];
  alt: string;
}> = ({ frame, alt }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pad = 6;
    const maxW = canvas.width - pad * 2;
    const maxH = canvas.height - pad * 2;
    const scale = Math.min(maxW / frame.width, maxH / frame.height);
    const dw = frame.width * scale;
    const dh = frame.height * scale;
    ctx.drawImage(
      frame.canvas,
      (canvas.width - dw) / 2,
      canvas.height - dh - pad,
      dw,
      dh
    );
  }, [frame]);

  return (
    <canvas
      ref={ref}
      width={160}
      height={160}
      aria-label={alt}
      className="w-full h-full object-contain ink-render"
    />
  );
};
