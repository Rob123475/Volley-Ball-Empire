/**
 * 1.2 section 11a: Settings > Display, "Graphics": High, Medium or Low, so a slower PC can step down.
 * Remembered on this PC; the court uses it from the next match it opens.
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GRAPHICS_LEVELS, readGraphics, saveGraphics } from "@/lib/court-settings";

export function GraphicsSetting() {
  const [level, setLevel] = useState(readGraphics);
  const about = GRAPHICS_LEVELS.find((l) => l.level === level)?.about;
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold">Graphics</p>
      <div className="flex flex-wrap gap-2">
        {GRAPHICS_LEVELS.map((l) => (
          <Button key={l.level} size="sm" variant={level === l.level ? "default" : "outline"} data-testid={`graphics-${l.level}`}
            onClick={() => { setLevel(l.level); saveGraphics(l.level); }}>
            {l.label}{l.level === "high" ? " (default)" : ""}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{about} Applies from the next match.</p>
    </div>
  );
}
