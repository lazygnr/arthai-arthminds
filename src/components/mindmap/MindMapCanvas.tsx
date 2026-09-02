import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MindMapNode } from "@/lib/knowledge";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Maximize2, ChevronRight } from "lucide-react";

type Laid = {
  key: string;
  label: string;
  detail?: string;
  depth: number;
  x: number;
  y: number;
  parent?: string;
  hasChildren: boolean;
  collapsed: boolean;
};

const COL = 250;
const ROW = 58;
const CARD_W = 200;

function layout(root: MindMapNode | undefined, collapsed: Set<string>) {
  const nodes: Laid[] = [];
  if (!root) return { nodes, height: 0, width: 0 };
  let cursor = 0;

  const walk = (node: MindMapNode, depth: number, key: string, parent?: string): number => {
    const kids = node.children || [];
    const isCollapsed = collapsed.has(key);
    let y: number;
    if (!kids.length || isCollapsed) {
      y = cursor * ROW;
      cursor += 1;
    } else {
      const ys = kids.map((child, i) => walk(child, depth + 1, `${key}.${i}`, key));
      y = (ys[0] + ys[ys.length - 1]) / 2;
    }
    nodes.push({
      key,
      label: node.label,
      detail: node.detail,
      depth,
      x: depth * COL,
      y,
      parent,
      hasChildren: kids.length > 0,
      collapsed: isCollapsed,
    });
    return y;
  };

  walk(root, 0, "0");
  const maxDepth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  return { nodes, height: Math.max(cursor, 1) * ROW, width: (maxDepth + 1) * COL };
}

export default function MindMapCanvas({
  root,
  onSelect,
}: {
  root?: MindMapNode;
  onSelect?: (node: { label: string; detail?: string }) => void;
}) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [active, setActive] = useState<string>("0");
  const dragging = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { nodes, height, width } = useMemo(() => layout(root, collapsed), [root, collapsed]);
  const byKey = useMemo(() => new Map(nodes.map((n) => [n.key, n])), [nodes]);

  const fit = useCallback(() => {
    const el = wrapRef.current;
    if (!el || !width || !height) return;
    const scale = Math.min((el.clientWidth - 80) / (width + CARD_W), (el.clientHeight - 80) / (height + 60), 1);
    setZoom(Math.max(scale, 0.35));
    setPan({ x: 40, y: 40 });
  }, [width, height]);

  useEffect(() => { fit(); }, [fit]);

  const toggle = (key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-node]")) return;
    dragging.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d) return;
    setPan({ x: d.px + (e.clientX - d.x), y: d.py + (e.clientY - d.y) });
  };
  const endDrag = () => { dragging.current = null; };

  if (!root) {
    return (
      <div className="grid h-full place-items-center text-sm text-muted-foreground">
        This map has no content yet.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-muted/10" ref={wrapRef}>
      <div
        className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="origin-top-left"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          <svg
            width={width + CARD_W + 40}
            height={height + 80}
            className="absolute inset-0 pointer-events-none overflow-visible"
          >
            {nodes.map((n) => {
              if (!n.parent) return null;
              const p = byKey.get(n.parent);
              if (!p) return null;
              const x1 = p.x + CARD_W;
              const y1 = p.y + 18;
              const x2 = n.x;
              const y2 = n.y + 18;
              const mid = (x1 + x2) / 2;
              return (
                <path
                  key={`e-${n.key}`}
                  d={`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth={n.depth === 1 ? 1.6 : 1.1}
                />
              );
            })}
          </svg>

          <div className="relative" style={{ width: width + CARD_W + 40, height: height + 80 }}>
            {nodes.map((n) => (
              <div
                key={n.key}
                data-node
                className="absolute"
                style={{ left: n.x, top: n.y, width: CARD_W }}
              >
                <button
                  onClick={() => { setActive(n.key); onSelect?.({ label: n.label, detail: n.detail }); }}
                  onDoubleClick={() => n.hasChildren && toggle(n.key)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition-fast ${
                    n.depth === 0
                      ? "border-primary/50 bg-primary/10"
                      : active === n.key
                        ? "border-primary/40 bg-card"
                        : "border-border/60 bg-card hover:border-border"
                  }`}
                >
                  <div className={`truncate ${n.depth === 0 ? "text-[13px] font-semibold" : "text-[12px] font-medium"}`}>
                    {n.label}
                  </div>
                </button>
                {n.hasChildren && (
                  <button
                    aria-label={n.collapsed ? "Expand branch" : "Collapse branch"}
                    onClick={() => toggle(n.key)}
                    className="absolute -right-2.5 top-1/2 -translate-y-1/2 grid h-5 w-5 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
                  >
                    <ChevronRight className={`h-3 w-3 transition-transform ${n.collapsed ? "" : "rotate-90"}`} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-border/60 bg-background/90 p-1 backdrop-blur">
        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.3, +(z - 0.15).toFixed(2)))}>
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <span className="w-10 text-center text-[11px] font-mono text-muted-foreground">{Math.round(zoom * 100)}%</span>
        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Fit to screen" onClick={fit}>
          <Maximize2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
