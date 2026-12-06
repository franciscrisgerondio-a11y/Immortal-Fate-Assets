import React, { useEffect, useMemo, useRef } from 'react';
import { PixelBuffer } from '../pipeline/pixelCore';

interface PixelBufferCanvasProps {
  buffer: PixelBuffer;
  frameWidth?: number;
  frameHeight?: number;
  row?: number;
  col?: number;
  animateCols?: number[];
  fps?: number;
  scale?: number;
  checkerboard?: boolean;
  className?: string;
  alt?: string;
}

export const PixelBufferCanvas: React.FC<PixelBufferCanvasProps> = ({
  buffer,
  frameWidth,
  frameHeight,
  row = 0,
  col = 0,
  animateCols,
  fps = 6,
  scale = 2,
  checkerboard = true,
  className = '',
  alt,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const fw = frameWidth ?? buffer.width;
  const fh = frameHeight ?? buffer.height;

  const offscreen = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = buffer.width;
    c.height = buffer.height;
    const ctx = c.getContext('2d');
    if (ctx) {
      const img = new ImageData(
        new Uint8ClampedArray(buffer.data),
        buffer.width,
        buffer.height
      );
      ctx.putImageData(img, 0, 0);
    }
    return c;
  }, [buffer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawCol = (frameCol: number) => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, fw, fh);
      const sx = frameCol * fw;
      const sy = row * fh;
      ctx.drawImage(offscreen, sx, sy, fw, fh, 0, 0, fw, fh);
    };

    if (!animateCols || animateCols.length <= 1) {
      drawCol(animateCols?.[0] ?? col);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const idx = Math.floor(((now - start) / 1000) * fps) % animateCols.length;
      drawCol(animateCols[idx]);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [offscreen, fw, fh, row, col, animateCols, fps]);

  return (
    <canvas
      ref={canvasRef}
      width={fw}
      height={fh}
      aria-label={alt}
      style={{
        width: `${fw * scale}px`,
        height: `${fh * scale}px`,
      }}
      className={`ink-render shrink-0 ${checkerboard ? 'pixel-checker' : ''} ${className}`}
    />
  );
};
