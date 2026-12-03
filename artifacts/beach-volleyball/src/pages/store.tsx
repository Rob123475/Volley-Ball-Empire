/**
 * 1.2 D4 (Rob, 23 Nov): the Store, opened in section 27 step 2 (2 Dec; docs/update-1.2/STORE-PROPOSAL.md). Its
 * own money (the profile's wallet, never a career's), earned by playing Exhibition games; the accessories and Rob's
 * swimwear prints, each bought once (its colour is chosen on the Exhibition set-up screen, free). Two items are
 * his from the start. While data/store-settings.json says "open": false the side menu has no Store or Inventory
 * pill and this page sends the player back to the dashboard. The Inventory (28c, Rob: "an inventory pill showing
 * what weve bought") is this page's other half: /inventory.
 */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Wallet, Check, Package, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type PrintOpt = { colours: string[]; colourways?: { id: string; name: string; picture: string }[] };
type StoreItem = { id: string; name: string; slot: string; price: number; picture: string; colour: string; lenses?: string[]; print?: PrintOpt };
type Owned = { id: number; itemId: string; colour: string; worn: boolean };
export type StoreState =
  | { open: false }
  | { open: true; everythingOpen: boolean; profile?: { id: number; name: string }; currency: string; balance: number; free: string[]; items: StoreItem[]; owned: Owned[] };

/** The store's state; the side menu shows the Store and Inventory pills only when it says open. */
export function useStore() {
  return useQuery<StoreState>({
    queryKey: ["store"],
    queryFn: () => fetch("/api/store", { credentials: "same-origin" }).then((r) => r.json()),
    staleTime: 30_000,
  });
}

export const SLOT_LABEL: Record<string, string> = {
  hat: "Hat", sunglasses: "Sunglasses", shoes: "Shoes", bracelet: "Bracelet", earrings: "Earrings", necklace: "Necklace", legpiece: "Leg piece", print: "Swimwear print",
};
export const money = (currency: string, n: number) => `${currency}${n.toLocaleString()}`;

async function post(path: string, body: unknown) {
  const r = await fetch(path, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error ?? "Something went wrong.");
  return data;
}

function ItemCard({ item, mine, free, currency, balance, testing }: { item: StoreItem; mine: boolean; free: boolean; currency: string; balance: number; testing: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const buy = useMutation({
    mutationFn: () => post("/api/store/buy", { itemId: item.id, colour: item.colour }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["store"] }); qc.invalidateQueries({ queryKey: ["exhibition-options"], refetchType: "all" }); qc.invalidateQueries({ queryKey: ["exhibition-profiles"], refetchType: "all" }); toast({ title: `${item.name} bought. Saved`, description: "In your inventory and saved in this profile. Wear it on the Exhibition set-up screen, in any colour." }); },
    onError: (e: Error) => toast({ title: "Not bought", description: e.message, variant: "destructive" }),
  });
  const short = balance < item.price;
  return (
    <Card className="flex flex-col overflow-hidden" data-testid={`store-item-${item.id}`}>
      <div className="relative aspect-square bg-muted overflow-hidden">
        <img src={item.picture} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
        {mine && <Badge className="absolute right-2 top-2 gap-1"><Check className="h-3 w-3" />{free ? "Yours from the start" : "Yours"}</Badge>}
      </div>
      <CardContent className="flex flex-col gap-3 p-4 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">{item.name}</span>
          <span className="text-sm font-semibold">{money(currency, item.price)}</span>
        </div>
        <Badge variant="secondary" className="w-fit">{SLOT_LABEL[item.slot] ?? item.slot}</Badge>
        <div className="mt-auto">
          {mine ? (
            <Button variant="outline" disabled className="w-full" data-testid={`owned-${item.id}`}><Check className="h-4 w-4 mr-2" />In your inventory</Button>
          ) : (
            <Button className="w-full" onClick={() => buy.mutate()} disabled={buy.isPending || short || testing} data-testid={`buy-${item.id}`}>
              <ShoppingBag className="h-4 w-4 mr-2" />{short ? `Needs ${money(currency, item.price - balance)} more` : `Buy for ${money(currency, item.price)}`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/** The wallet's figure, as the Store and the Inventory show it. */
export function Balance({ currency, balance }: { currency: string; balance: number }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border px-4 py-2 text-lg font-semibold" data-testid="store-balance">
      <Wallet className="h-5 w-5" />{money(currency, balance)}
    </div>
  );
}

export function TestingNote() {
  return <div className="rounded-lg border border-amber-500/60 bg-amber-500/10 p-3 text-sm font-semibold" data-testid="store-testing">TEST: EVERYTHING OPEN. Every item is yours and nothing is sold (data/store-settings.json, "everythingOpen"). Never shipped on.</div>;
}

/**
 * 1.2 section 38 (Rob, 3 Dec): from the Exhibition set-up page the Store and the Inventory are their own pages
 * (/exhibition/store, /exhibition/inventory), outside the career's guard, so they open with no career loaded; a
 * Back button returns to the set-up, which the profile saved on the way out (39b). In a career they stay in its
 * side menu (/store, /inventory).
 */
function Frame({ exhibition, children }: { exhibition?: boolean; children: React.ReactNode }) {
  const [, navigate] = useLocation();
  if (!exhibition) return <>{children}</>;
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <button type="button" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" onClick={() => navigate("/exhibition")} data-testid="store-back-to-exhibition"><ArrowLeft className="h-4 w-4" /> Back to the Exhibition set-up</button>
        {children}
      </div>
    </div>
  );
}
function NotSignedIn({ exhibition }: { exhibition?: boolean }) {
  return <Frame exhibition={exhibition}><p className="text-muted-foreground" data-testid="store-not-signed-in">Choose a profile on the title screen first.</p></Frame>;
}
const signedOut = (d: unknown) => !!d && typeof d === "object" && !("open" in (d as object));

export default function StorePage({ exhibition }: { exhibition?: boolean } = {}) {
  const { data } = useStore();
  const [, navigate] = useLocation();
  const base = exhibition ? "/exhibition" : "";
  // Closed: no way in.
  useEffect(() => { if (data && data.open === false) navigate(exhibition ? "/exhibition" : "/"); }, [data, navigate, exhibition]);
  if (signedOut(data)) return <NotSignedIn exhibition={exhibition} />;
  if (!data || !data.open) return null;
  const owned = new Set(data.owned.map((o) => o.itemId));
  const accessories = data.items.filter((i) => i.slot !== "print"), prints = data.items.filter((i) => i.slot === "print");
  const card = (item: StoreItem) => (
    <ItemCard key={item.id} item={item} mine={owned.has(item.id)} free={data.free.includes(item.id)} currency={data.currency} balance={data.balance} testing={data.everythingOpen} />
  );
  return (
    <Frame exhibition={exhibition}>
    <div className="space-y-6" data-testid="store-page">
      {data.everythingOpen && <TestingNote />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Store{data.profile && <span className="ml-3 text-lg font-semibold text-muted-foreground" data-testid="store-profile">{data.profile.name}</span>}</h1>
          <p className="text-muted-foreground">For Exhibition games: earn money by playing them, a win pays more. Your own money: it never touches a career's.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate(`${base}/inventory`)} data-testid="store-to-inventory"><Package className="h-4 w-4 mr-2" />Inventory ({owned.size} of {data.items.length})</Button>
          <Balance currency={data.currency} balance={data.balance} />
        </div>
      </div>
      <h2 className="text-xl font-semibold">Accessories</h2>
      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">{accessories.map(card)}</div>
      <h2 className="text-xl font-semibold">Swimwear prints <span className="text-sm font-normal text-muted-foreground">for a custom team's players</span></h2>
      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">{prints.map(card)}</div>
    </div>
    </Frame>
  );
}

/** Section 28c: the Inventory pill's page: what he has bought (and the two from the start), by kind. */
export function InventoryPage({ exhibition }: { exhibition?: boolean } = {}) {
  const { data } = useStore();
  const [, navigate] = useLocation();
  const base = exhibition ? "/exhibition" : "";
  useEffect(() => { if (data && data.open === false) navigate(exhibition ? "/exhibition" : "/"); }, [data, navigate, exhibition]);
  if (signedOut(data)) return <NotSignedIn exhibition={exhibition} />;
  if (!data || !data.open) return null;
  const mine = data.items.filter((i) => data.owned.some((o) => o.itemId === i.id));
  // 1.2 section 30b: laid out like the Store: tiles the Store's size running across the page, the accessories grouped by
  // kind (in the Store's slot order), then the swimwear prints; each tile says its kind
  const order = Object.keys(SLOT_LABEL);
  const accessories = mine.filter((i) => i.slot !== "print").sort((x, y) => order.indexOf(x.slot) - order.indexOf(y.slot));
  const prints = mine.filter((i) => i.slot === "print");
  const tile = (i: StoreItem) => (
    <Card key={i.id} className="flex flex-col overflow-hidden" data-testid={`inventory-${i.id}`}>
      <div className="relative aspect-square bg-muted overflow-hidden">
        <img src={i.picture} alt={i.name} className="w-full h-full object-cover" loading="lazy" />
        {data.owned.find((o) => o.itemId === i.id)?.worn && <Badge className="absolute right-2 top-2">Worn</Badge>}
      </div>
      <CardContent className="flex flex-col gap-2 p-4">
        <span className="font-semibold">{i.name}</span>
        <Badge variant="secondary" className="w-fit">{SLOT_LABEL[i.slot] ?? i.slot}</Badge>
      </CardContent>
    </Card>
  );
  return (
    <Frame exhibition={exhibition}>
    <div className="space-y-6" data-testid="inventory-page">
      {data.everythingOpen && <TestingNote />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory{data.profile && <span className="ml-3 text-lg font-semibold text-muted-foreground">{data.profile.name}</span>}</h1>
          <p className="text-muted-foreground" data-testid="inventory-count">{mine.length} of {data.items.length} collected. Everything here is yours to wear in an Exhibition game, in any colour.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate(`${base}/store`)} data-testid="inventory-to-store"><ShoppingBag className="h-4 w-4 mr-2" />Store</Button>
          <Balance currency={data.currency} balance={data.balance} />
        </div>
      </div>
      {accessories.length > 0 && <>
        <h2 className="text-xl font-semibold">Accessories <span className="text-sm font-normal text-muted-foreground">{accessories.length} of {data.items.filter((i) => i.slot !== "print").length}</span></h2>
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(200px,1fr))]" data-testid="inventory-accessories">{accessories.map(tile)}</div>
      </>}
      <h2 className="text-xl font-semibold">Swimwear prints <span className="text-sm font-normal text-muted-foreground">{prints.length} of {data.items.filter((i) => i.slot === "print").length}</span></h2>
      {prints.length > 0
        ? <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(200px,1fr))]" data-testid="inventory-prints">{prints.map(tile)}</div>
        : <p className="text-sm text-muted-foreground">None yet. <button type="button" className="underline hover:text-foreground" onClick={() => navigate(`${base}/store`)}>The Store has {data.items.filter((i) => i.slot === "print").length}.</button></p>}
    </div>
    </Frame>
  );
}
