/**
 * Settings > Controls: Auto or Manual on the 3D court, the assists for Manual
 * (1.2 15d), and the court's controls. The same panel is on the Settings page
 * and in the 3D court's settings (pages/court.tsx, Rob, 16 Oct), where a choice
 * goes to the court at once. The caller stores Auto/Manual
 * (lib/court-settings.ts saveControlMode); the panel stores the assists itself
 * (saveCourtAssists) and tells the caller (onAssists) so the court can be told.
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  COURT_CONTROLS, COURT_OTHER_CONTROLS, ASSISTS, ASSIST_PRESETS, assistPreset, readCourtAssists, saveCourtAssists,
  type ControlMode, type CourtAssists, type AssistPreset,
} from "@/lib/court-settings";

const PRESET_NAMES: Record<AssistPreset, string> = { full: "Full", some: "Some", off: "Off" };

export function ControlsSettings({ mode, onChoose, onAssists }: { mode: ControlMode; onChoose: (mode: ControlMode) => void; onAssists?: (a: CourtAssists) => void }) {
  const [assists, setAssists] = useState<CourtAssists>(readCourtAssists);
  const preset = assistPreset(assists);
  function choose(a: CourtAssists) {
    setAssists(a);
    saveCourtAssists(a);
    onAssists?.(a);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["auto", "manual"] as const).map((m) => (
          <Button key={m} size="sm" variant={mode === m ? "default" : "outline"} onClick={() => onChoose(m)} data-testid={`controls-${m}`}>
            {m === "auto" ? "Auto: the AI plays" : "Manual: you play one of your pair"}
          </Button>
        ))}
      </div>
      <div className="space-y-3" data-testid="assists">
        <div className="text-sm font-semibold">Assists in Manual</div>
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(PRESET_NAMES) as AssistPreset[]).map((p) => (
            <Button key={p} size="sm" variant={preset === p ? "default" : "outline"} onClick={() => choose({ ...ASSIST_PRESETS[p] })} data-testid={`assists-${p}`}>
              {PRESET_NAMES[p]}
            </Button>
          ))}
          {preset === null && <span className="text-xs text-muted-foreground">Your own mix</span>}
        </div>
        <p className="text-xs text-muted-foreground">Start on Full; as your timing gets better, wind them off one by one.</p>
        {ASSISTS.map(({ key, label, what }) => (
          <div key={key} className="flex items-start justify-between gap-4">
            <div>
              <Label htmlFor={`assist-${key}`} className="text-sm font-semibold">{label}</Label>
              <div className="text-xs text-muted-foreground">{what}</div>
            </div>
            <Switch id={`assist-${key}`} checked={assists[key]} onCheckedChange={(v) => choose({ ...assists, [key]: v })} data-testid={`assist-${key}`} />
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" data-testid="controls-table">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="py-1 pr-3 font-medium">In Manual</th><th className="py-1 pr-3 font-medium">Keyboard</th>
              <th className="py-1 pr-3 font-medium">Xbox pad</th><th className="py-1 font-medium">PlayStation pad</th>
            </tr>
          </thead>
          <tbody>
            {COURT_CONTROLS.map((c) => (
              <tr key={c.action} className="border-t border-border">
                <td className="py-1 pr-3">{c.action}</td><td className="py-1 pr-3 font-semibold">{c.keyboard}</td>
                <td className="py-1 pr-3">{c.xbox}</td><td className="py-1">{c.playstation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="text-xs text-muted-foreground space-y-1">
        {COURT_OTHER_CONTROLS.map((c) => <li key={c.action}><span className="font-semibold text-foreground">{c.action}:</span> {c.how}</li>)}
      </ul>
    </div>
  );
}
