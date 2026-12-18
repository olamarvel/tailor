import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Highlighter, Pen, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { SketchItem } from '../../core/types';

interface SketchPadProps {
  onSave: (sketch: SketchItem) => void;
}

type TemplateType = SketchItem['template'];
type ToolType = 'pen' | 'chalk' | 'eraser';

const COLORS = ['#1C1917', '#C25E3E', '#0F766E', '#D97706', '#57534E'];
const WIDTHS = [2, 5, 10];
const TEMPLATES: TemplateType[] = ['Blank', 'Front Bodice', 'Full Figure', 'Trouser Flat'];

export const SketchPad: React.FC<SketchPadProps> = ({ onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [template, setTemplate] = useState<TemplateType>('Front Bodice');
  const [tool, setTool] = useState<ToolType>('pen');
  const [color, setColor] = useState<string>(COLORS[0]);
  const [strokeWidth, setStrokeWidth] = useState<number>(WIDTHS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [title, setTitle] = useState('');

  const drawTemplateGuide = (ctx: CanvasRenderingContext2D, w: number, h: number, tmpl: TemplateType) => {
    ctx.save();
    ctx.strokeStyle = '#E7E2DA';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    if (tmpl === 'Front Bodice') {
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.15);
      ctx.lineTo(w * 0.25, h * 0.22);
      ctx.lineTo(w * 0.3, h * 0.55);
      ctx.lineTo(w * 0.33, h * 0.85);
      ctx.lineTo(w * 0.67, h * 0.85);
      ctx.lineTo(w * 0.7, h * 0.55);
      ctx.lineTo(w * 0.75, h * 0.22);
      ctx.lineTo(w * 0.65, h * 0.15);
      ctx.quadraticCurveTo(w * 0.5, h * 0.24, w * 0.35, h * 0.15);
      ctx.stroke();
    } else if (tmpl === 'Full Figure') {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.12, 16, 0, Math.PI * 2);
      ctx.moveTo(w * 0.34, h * 0.2);
      ctx.lineTo(w * 0.66, h * 0.2);
      ctx.lineTo(w * 0.6, h * 0.48);
      ctx.lineTo(w * 0.68, h * 0.9);
      ctx.lineTo(w * 0.32, h * 0.9);
      ctx.lineTo(w * 0.4, h * 0.48);
      ctx.closePath();
      ctx.stroke();
    } else if (tmpl === 'Trouser Flat') {
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.12);
      ctx.lineTo(w * 0.68, h * 0.12);
      ctx.lineTo(w * 0.72, h * 0.9);
      ctx.lineTo(w * 0.54, h * 0.9);
      ctx.lineTo(w * 0.5, h * 0.42);
      ctx.lineTo(w * 0.46, h * 0.9);
      ctx.lineTo(w * 0.28, h * 0.9);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  };

  const resetCanvas = (tmpl: TemplateType) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawTemplateGuide(ctx, canvas.width, canvas.height, tmpl);
    setHistory([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  useEffect(() => {
    resetCanvas(template);
  }, [template]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 1;
      ctx.lineWidth = strokeWidth * 2.5;
    } else if (tool === 'chalk') {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = strokeWidth * 2.2;
    } else {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 1;
      ctx.lineWidth = strokeWidth;
    }
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.globalAlpha = 1;
    setHistory((prev) => [...prev.slice(-14), ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const nextHistory = history.slice(0, -1);
    ctx.putImageData(nextHistory[nextHistory.length - 1], 0, 0);
    setHistory(nextHistory);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave({
      id: `sketch-${Date.now()}`,
      dataUrl: canvas.toDataURL('image/png'),
      template,
      title: title.trim() || `${template} Sketch`,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    resetCanvas(template);
  };

  return (
    <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TEMPLATES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTemplate(t)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                template === t
                  ? 'bg-[#1C1917] text-white'
                  : 'border border-[#E7E2DA] bg-[#FAF8F5] text-[#57534E]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTool('pen')}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
              tool === 'pen' ? 'border-[#C25E3E] bg-[#C25E3E]/10 text-[#C25E3E]' : 'border-[#E7E2DA]'
            }`}
            aria-label="Pen tool"
          >
            <Pen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setTool('chalk')}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
              tool === 'chalk' ? 'border-[#C25E3E] bg-[#C25E3E]/10 text-[#C25E3E]' : 'border-[#E7E2DA]'
            }`}
            aria-label="Chalk highlighter tool"
          >
            <Highlighter className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
              tool === 'eraser' ? 'border-[#C25E3E] bg-[#C25E3E]/10 text-[#C25E3E]' : 'border-[#E7E2DA]'
            }`}
            aria-label="Eraser tool"
          >
            <Eraser className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E2DA] text-[#57534E]"
            aria-label="Undo stroke"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => resetCanvas(template)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E2DA] text-[#57534E]"
            aria-label="Clear sketch"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Colors & Stroke Widths */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                if (tool === 'eraser') setTool('pen');
              }}
              className={`h-7 w-7 rounded-full border-2 ${
                color === c ? 'border-[#C25E3E] scale-110' : 'border-[#E7E2DA]'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setStrokeWidth(w)}
              className={`rounded-md border px-2 py-1 text-xs font-medium ${
                strokeWidth === w
                  ? 'border-[#1C1917] bg-[#1C1917] text-white'
                  : 'border-[#E7E2DA] text-[#57534E]'
              }`}
            >
              {w}px
            </button>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={360}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full touch-none rounded-xl border border-[#E7E2DA] bg-white cursor-crosshair"
      />

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sketch title (e.g. Back Neckline Detail)"
          className="min-h-[44px] flex-1 rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-xs"
        />
        <button
          type="button"
          onClick={handleSave}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#C25E3E] px-4 text-xs font-semibold text-white"
        >
          <Save className="h-4 w-4" />
          Save Sketch
        </button>
      </div>
    </div>
  );
};
