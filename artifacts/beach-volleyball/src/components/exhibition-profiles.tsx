/**
 * 1.2 sections 39 to 41 (Rob, 3 Dec): the Exhibition profiles on the set-up page.
 *
 * Each profile has its own Store money and items and its last set-up; the one in use is shown beside the pills
 * ("Rob · $2,000 · 3 of 29"). It saves by itself (after a purchase, after a match, before the Store) with a "Saved"
 * message. The Load / Save pill opens this panel: Save now, and the list of every place (maxProfiles, 8), the free
 * ones marked, each to load, rename or delete (delete asks first), or a new profile in a free place. No scrolling:
 * the eight places sit in two columns of four.
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Save, Plus, Pencil, Trash2, Upload } from "lucide-react";

export type ProfileView = {
  id: number; slot: number; name: string; balance: number | null; owned: number; of: number;
  setup: unknown; savedAt: string | null; savedWhat: string | null;
};
export type Profiles = { max: number; currency: string; current: number; profiles: ProfileView[] };

export function useProfiles() {
  return useQuery<Profiles | null>({
    queryKey: ["exhibition-profiles"],
    queryFn: async () => {
      const r = await fetch("/api/exhibition/profiles", { credentials: "same-origin" });
      return r.ok ? r.json() : null;
    },
  });
}

export async function profilePost(path: string, body: unknown = {}): Promise<Profiles> {
  const r = await fetch(`/api/exhibition/profiles${path}`, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d?.error ?? "Something went wrong.");
  return d;
}

export const profileLine = (p: ProfileView, currency: string) =>
  `${p.name} · ${p.balance == null ? "" : `${currency}${p.balance.toLocaleString()} · `}${p.owned} of ${p.of}`;

function when(iso: string | null) {
  if (!iso) return "never saved";
  const d = new Date(iso);
  return `saved ${d.toLocaleDateString(undefined, { day: "numeric", month: "short" })} ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}

export function ProfilesPanel({ open, onOpenChange, data, onSaveNow, onLoad, onChanged, busy }: {
  open: boolean; onOpenChange: (o: boolean) => void; data: Profiles;
  onSaveNow: () => void; onLoad: (id: number) => void; onChanged: (d: Profiles, msg: string) => void; busy: boolean;
}) {
  const [editing, setEditing] = useState<{ slot: number; id: number | null; name: string } | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (f: () => Promise<Profiles>, msg: string) => {
    setError(null);
    try { onChanged(await f(), msg); setEditing(null); setDeleting(null); } catch (e) { setError((e as Error).message); }
  };
  const places = Array.from({ length: data.max }, (_, i) => i + 1);
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setEditing(null); setDeleting(null); setError(null); } }}>
      <DialogContent className="max-w-3xl" data-testid="profiles-panel">
        <DialogHeader>
          <DialogTitle>Load / Save</DialogTitle>
          <DialogDescription>Each profile has its own Store money and items and its last set-up. It saves by itself after a purchase and after a match. Up to {data.max}.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onSaveNow} disabled={busy} className="bg-teal-600 text-white hover:bg-teal-600/90" data-testid="profiles-save-now"><Save className="mr-2 h-4 w-4" />Save now</Button>
          <span className="text-sm text-muted-foreground">Saves this set-up into {data.profiles.find((p) => p.id === data.current)?.name}.</span>
        </div>
        {error && <div className="rounded-md border border-destructive/50 bg-destructive/10 p-2 text-sm" data-testid="profiles-error">{error}</div>}
        <div className="grid gap-2 sm:grid-cols-2" data-testid="profiles-list">
          {places.map((slot) => {
            const p = data.profiles.find((x) => x.slot === slot);
            const inUse = p?.id === data.current;
            const edit = editing?.slot === slot;
            return (
              <div key={slot} className={`flex min-h-[4.25rem] flex-col justify-center gap-1 rounded-lg border px-3 py-2 ${inUse ? "border-teal-600 bg-teal-600/10" : ""}`} data-testid={`profile-place-${slot}`}>
                {edit ? (
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const name = editing!.name; run(() => (editing!.id == null ? profilePost("", { name, slot }) : profilePost(`/${editing!.id}/rename`, { name })), editing!.id == null ? `${name} made and in use` : `Renamed ${name}`); }}>
                    <Input autoFocus value={editing!.name} maxLength={24} placeholder="Name" onChange={(e) => setEditing({ ...editing!, name: e.target.value })} aria-label={`Profile ${slot} name`} data-testid={`profile-name-${slot}`} />
                    <Button type="submit" size="sm" disabled={busy || !editing!.name.trim()} data-testid={`profile-ok-${slot}`}>OK</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                  </form>
                ) : p ? (
                  deleting === p.id ? (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold">Delete {p.name}, its money and its items?</span>
                      <Button size="sm" variant="destructive" disabled={busy} onClick={() => run(() => profilePost(`/${p.id}/delete`), `${p.name} deleted`)} data-testid={`profile-delete-yes-${slot}`}>Delete</Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleting(null)}>Keep it</Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold" data-testid={`profile-line-${slot}`}>{slot}. {profileLine(p, data.currency)}</span>
                        {inUse ? <Badge className="bg-teal-600">In use</Badge> : (
                          <Button size="sm" className="h-7 bg-teal-600 text-white hover:bg-teal-600/90" disabled={busy} onClick={() => onLoad(p.id)} data-testid={`profile-load-${slot}`}><Upload className="mr-1 h-3 w-3" />Load</Button>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>{when(p.savedAt)}</span>
                        <span className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setEditing({ slot, id: p.id, name: p.name })} data-testid={`profile-rename-${slot}`}><Pencil className="mr-1 h-3 w-3" />Rename</Button>
                          {data.profiles.length > 1 && <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setDeleting(p.id)} data-testid={`profile-delete-${slot}`}><Trash2 className="mr-1 h-3 w-3" />Delete</Button>}
                        </span>
                      </div>
                    </>
                  )
                ) : (
                  <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span>{slot}. Free</span>
                    <Button size="sm" variant="outline" className="h-7" onClick={() => setEditing({ slot, id: null, name: "" })} data-testid={`profile-new-${slot}`}><Plus className="mr-1 h-3 w-3" />New profile</Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
