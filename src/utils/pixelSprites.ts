function px(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(ox + x * scale),
    Math.round(oy + y * scale),
    Math.max(1, Math.round(w * scale)),
    Math.max(1, Math.round(h * scale))
  );
}

// High-detail 32x32 16-bit SNES/GBA shaded Azure Sword Knight
export function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  size: number,
  frame: number,
  facingRight = true
) {
  const s = size / 32;
  const step = Math.floor(frame / 14) % 2;
  const bob = step;

  // Soft contact shadow anchored at feet
  ctx.fillStyle = 'rgba(7, 12, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(ox + size * 0.48, oy + size * 0.91, size * 0.28, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  if (!facingRight) {
    ctx.translate(ox + size, oy);
    ctx.scale(-1, 1);
    ox = 0;
    oy = 0;
  }

  // Dark silhouette outline for head & torso
  px(ctx, ox, oy, s, 9, 4 + bob, 12, 10, '#0B101B');
  px(ctx, ox, oy, s, 8, 6 + bob, 14, 7, '#0B101B');
  px(ctx, ox, oy, s, 7, 13 + bob, 15, 11, '#0B101B');

  // Flowing royal azure cape behind shoulder
  px(ctx, ox, oy, s, 6, 14 + bob, 5, 10, '#0B101B');
  px(ctx, ox, oy, s, 7, 15 + bob, 4, 8, '#0369A1');
  px(ctx, ox, oy, s, 8, 15 + bob, 2, 7, '#0EA5E9');

  // Boots with dark leather outline & highlights
  px(ctx, ox, oy, s, 9, 24, 5, 5, '#0B101B');
  px(ctx, ox, oy, s, 16, 24, 5, 5, '#0B101B');
  px(ctx, ox, oy, s, 10, 24, 3, 4, '#451A03');
  px(ctx, ox, oy, s, 10, 25, 2, 2, '#78350F');
  px(ctx, ox, oy, s, 17, 24, 3, 4, '#451A03');
  px(ctx, ox, oy, s, 17, 25, 2, 2, '#78350F');

  // Tunic & greaves
  px(ctx, ox, oy, s, 10, 21 + bob, 10, 3, '#1E3A8A');
  px(ctx, ox, oy, s, 11, 21 + bob, 8, 2, '#1D4ED8');

  // Steel breastplate, pauldrons & belt
  px(ctx, ox, oy, s, 10, 14 + bob, 11, 7, '#475569');
  px(ctx, ox, oy, s, 11, 14 + bob, 9, 5, '#94A3B8');
  px(ctx, ox, oy, s, 12, 15 + bob, 6, 3, '#CBD5E1');
  px(ctx, ox, oy, s, 13, 15 + bob, 3, 1, '#F1F5F9'); // specular steel shine
  // Shoulder pauldron
  px(ctx, ox, oy, s, 8, 13 + bob, 5, 4, '#334155');
  px(ctx, ox, oy, s, 9, 13 + bob, 3, 3, '#CBD5E1');
  px(ctx, ox, oy, s, 20, 14 + bob, 3, 4, '#94A3B8');
  // Gold belt & buckle
  px(ctx, ox, oy, s, 10, 20 + bob, 11, 2, '#78350F');
  px(ctx, ox, oy, s, 14, 20 + bob, 3, 2, '#F59E0B');
  px(ctx, ox, oy, s, 15, 20 + bob, 1, 1, '#FEF08A');

  // Face & shading
  px(ctx, ox, oy, s, 11, 8 + bob, 9, 6, '#FDBA74');
  px(ctx, ox, oy, s, 12, 8 + bob, 8, 5, '#FED7AA');
  px(ctx, ox, oy, s, 11, 12 + bob, 8, 2, '#FB923C');
  // Eyes
  px(ctx, ox, oy, s, 16, 10 + bob, 1, 2, '#0F172A');
  px(ctx, ox, oy, s, 19, 10 + bob, 1, 2, '#0F172A');

  // Navy-cobalt hair + silver circlet
  px(ctx, ox, oy, s, 10, 4 + bob, 10, 4, '#1E3A8A');
  px(ctx, ox, oy, s, 11, 5 + bob, 8, 3, '#2563EB');
  px(ctx, ox, oy, s, 12, 5 + bob, 5, 1, '#60A5FA');
  px(ctx, ox, oy, s, 9, 6 + bob, 3, 5, '#1E40AF');
  px(ctx, ox, oy, s, 18, 6 + bob, 3, 3, '#1D4ED8');
  // Azure circlet gem
  px(ctx, ox, oy, s, 11, 7 + bob, 9, 1, '#94A3B8');
  px(ctx, ox, oy, s, 15, 7 + bob, 2, 1, '#38BDF8');

  // Gauntlet hand gripping sword
  px(ctx, ox, oy, s, 21, 17 + bob, 3, 3, '#0B101B');
  px(ctx, ox, oy, s, 21, 18 + bob, 2, 2, '#CBD5E1');

  // Azure Rune Broadsword (dark outline, glowing blade core, gold crossguard)
  px(ctx, ox, oy, s, 23, 3 + bob, 4, 15, '#0B101B');
  px(ctx, ox, oy, s, 24, 4 + bob, 2, 13, '#0284C7');
  px(ctx, ox, oy, s, 24, 5 + bob, 2, 11, '#38BDF8');
  px(ctx, ox, oy, s, 24, 6 + bob, 1, 9, '#E0F2FE'); // bright edge
  // Rune glint pulsing on blade
  if (step === 0) {
    px(ctx, ox, oy, s, 25, 8 + bob, 1, 2, '#BAE6FD');
  }
  // Crossguard & pommel
  px(ctx, ox, oy, s, 21, 16 + bob, 7, 2, '#0B101B');
  px(ctx, ox, oy, s, 22, 16 + bob, 5, 1, '#F59E0B');
  px(ctx, ox, oy, s, 24, 19 + bob, 2, 3, '#78350F');
  px(ctx, ox, oy, s, 24, 21 + bob, 2, 1, '#38BDF8');

  ctx.restore();
}

export type EnemyKind = 'moss_golem' | 'mana_slime' | 'rune_sentinel' | 'crypt_wraith';

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  kind: EnemyKind,
  ox: number,
  oy: number,
  size: number,
  frame: number
) {
  const s = size / 24;
  const bob = (frame >> 4) % 2;

  ctx.fillStyle = 'rgba(7, 12, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(ox + size * 0.5, oy + size * 0.9, size * 0.34, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'mana_slime') {
    px(ctx, ox, oy, s, 4, 10 + bob, 16, 11 - bob, '#0B101B');
    px(ctx, ox, oy, s, 5, 9 + bob, 14, 11 - bob, '#0284C7');
    px(ctx, ox, oy, s, 6, 10 + bob, 12, 9 - bob, '#38BDF8');
    px(ctx, ox, oy, s, 7, 11 + bob, 4, 3, '#BAE6FD');
    px(ctx, ox, oy, s, 8, 11 + bob, 2, 1, '#F0F9FF');
    px(ctx, ox, oy, s, 8, 15 + bob, 2, 3, '#0F172A');
    px(ctx, ox, oy, s, 14, 15 + bob, 2, 3, '#0F172A');
  } else if (kind === 'moss_golem') {
    px(ctx, ox, oy, s, 4, 4 + bob, 16, 16, '#0B101B');
    px(ctx, ox, oy, s, 5, 5 + bob, 14, 14, '#57534E');
    px(ctx, ox, oy, s, 6, 6 + bob, 12, 10, '#78716C');
    px(ctx, ox, oy, s, 5, 4 + bob, 14, 4, '#3F6212');
    px(ctx, ox, oy, s, 7, 4 + bob, 10, 2, '#65A30D');
    px(ctx, ox, oy, s, 2, 8 + bob, 3, 10, '#44403C');
    px(ctx, ox, oy, s, 19, 8 + bob, 3, 10, '#44403C');
    px(ctx, ox, oy, s, 8, 10 + bob, 3, 3, '#38BDF8');
    px(ctx, ox, oy, s, 13, 10 + bob, 3, 3, '#38BDF8');
  } else if (kind === 'rune_sentinel') {
    px(ctx, ox, oy, s, 5, 3 + bob, 14, 18, '#0B101B');
    px(ctx, ox, oy, s, 6, 4 + bob, 12, 15, '#334155');
    px(ctx, ox, oy, s, 7, 5 + bob, 10, 12, '#475569');
    px(ctx, ox, oy, s, 3, 7 + bob, 3, 10, '#1E293B');
    px(ctx, ox, oy, s, 18, 7 + bob, 3, 10, '#1E293B');
    px(ctx, ox, oy, s, 9, 6 + bob, 6, 2, '#38BDF8');
    px(ctx, ox, oy, s, 11, 10 + bob, 2, 5, '#38BDF8');
    px(ctx, ox, oy, s, 10, 12 + bob, 4, 1, '#BAE6FD');
  } else {
    px(ctx, ox, oy, s, 5, 3 + bob, 14, 16, '#0B101B');
    px(ctx, ox, oy, s, 6, 4 + bob, 12, 13, '#312E81');
    px(ctx, ox, oy, s, 7, 5 + bob, 10, 10, '#4338CA');
    px(ctx, ox, oy, s, 7, 16 + bob, 3, 4 - bob, '#312E81');
    px(ctx, ox, oy, s, 14, 16 + bob, 3, 4 - bob, '#312E81');
    px(ctx, ox, oy, s, 9, 8 + bob, 2, 3, '#F97316');
    px(ctx, ox, oy, s, 13, 8 + bob, 2, 3, '#F97316');
  }
}
