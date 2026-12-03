import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider, MutationCache } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LightboxProvider } from "@/components/image-lightbox";
import { AuthGuard } from "@/components/layout/auth-guard";
import { Shell } from "@/components/layout/shell";
import { MusicProvider } from "@/components/music/music-provider";
import { appNavigate, currentRouterPath } from "@/lib/app-navigate";

// Pages
import Dashboard        from "@/pages/dashboard";
import PlayerMarket     from "@/pages/players";
import Matches          from "@/pages/matches";
import ThreeDCourt      from "@/pages/court";
import Finances         from "@/pages/finances";
import ClubsPage, { ClubDetailPage } from "@/pages/clubs";
import NewCareer        from "@/pages/new-career";
import Day1Draft        from "@/pages/day1-draft";
import Preseason        from "@/pages/preseason";
import CareerEnd        from "@/pages/career-end";
import JobMarket        from "@/pages/job-market";
import ProfilePicker    from "@/pages/profile-picker";
import NotFound         from "@/pages/not-found";

// Hub pages
import TeamHub          from "@/pages/team-hub";
import StaffHub         from "@/pages/staff-hub";
import WorldTourHub     from "@/pages/world-tour";
import ContinentalHub   from "@/pages/continental";
import OlympicsHub      from "@/pages/olympics";
import ClubHub          from "@/pages/club-hub";
import CareerHub        from "@/pages/career-hub";

// Leaf pages kept for backward-compatible direct URLs
import TeamRoster         from "@/pages/team";
import Training           from "@/pages/training";
import Contracts          from "@/pages/contracts";
import StaffManagement    from "@/pages/staff";
import StaffMarket        from "@/pages/staff-market";
import MedicalCentre      from "@/pages/medical";
import TrophyCabinet      from "@/pages/trophy-cabinet";
import Facilities         from "@/pages/facilities";
import Wellbeing          from "@/pages/wellbeing";
import YouthAcademy       from "@/pages/youth-academy";
import Achievements       from "@/pages/achievements";
import ContinentalScouting from "@/pages/continental-scouting";
import MedicalMarket      from "@/pages/medical-market";
import CareerManagement   from "@/pages/career-management";
import ManagerProfile     from "@/pages/profile";
import ManagerContract    from "@/pages/manager-contract";
import CareerHistory      from "@/pages/career-history";
import LeagueLadders      from "@/pages/league-ladders";
import Leaderboard        from "@/pages/leaderboard";
import Rules from "@/pages/rules";
import SettingsPage from "@/pages/settings";
import StorePage, { InventoryPage } from "@/pages/store";
import ExhibitionPage from "@/pages/exhibition";
import ExhibitionOnlinePage from "@/pages/exhibition-online";
import ExhibitionCompetitionPage from "@/pages/exhibition-competition";
import { ONLINE_ON, COMPETITION_ON } from "@/lib/features";
import { useEffect } from "react";
import { useLocation } from "wouter";

// Competition pages — Continental
import RegionalOverview    from "@/pages/competition/regional-overview";
import RegionalFixtures    from "@/pages/competition/regional-fixtures";
import RegionalResults     from "@/pages/competition/regional-results";
import RegionalLadders     from "@/pages/competition/regional-ladders";
import ContinentalPools    from "@/pages/competition/continental-pools";
import PromotionRelegation from "@/pages/competition/promotion-relegation";
import RegionalHistory     from "@/pages/competition/regional-history";

// Competition pages — World Tour
import QualifiedTeams from "@/pages/competition/qualified-teams";
import WtFixtures     from "@/pages/competition/wt-fixtures";
import WtResults      from "@/pages/competition/wt-results";
import WtLadder       from "@/pages/competition/wt-ladder";
import WorldFinals    from "@/pages/competition/world-finals";
import WtHistory      from "@/pages/competition/wt-history";

import AnnualCalendar from "@/pages/annual-calendar";

// Competition pages — Olympics
// R-12: OlympicResults/MedalTable/OlympicHistory removed — each was a bare
// "coming in a future update" stub, both as a standalone route here and as
// a tab on OlympicsHub (pages/olympics.tsx). Not built, deleted.
import NationalSquads   from "@/pages/competition/national-squads";
import OlympicSchedule  from "@/pages/competition/olympic-schedule";
import NationalTeam     from "@/pages/national-team";

function isUnauthorized(error: unknown): boolean {
  return (error as { status?: number } | null)?.status === 401;
}

/**
 * P-03: in-app, not a page load. With no profile chosen, GET /auth/user
 * answers 401 on the very first screen, so this ran on every launch and
 * restarted the soundtrack before the player had pressed anything. Already on
 * the picker: stay there — every query it makes would otherwise send it to
 * itself again, with itself as the place to come back to.
 */
function redirectToLogin() {
  const here = currentRouterPath();
  if (here.startsWith("/login")) return;
  appNavigate(`/login?returnTo=${encodeURIComponent(here)}`);
}

/**
 * Default error handling for every mutation.
 *
 * Roughly forty player-facing actions — release a player, terminate a
 * contract, decline a sponsor, schedule training — were generated without an
 * onError, so they failed in complete silence: the click did nothing and the
 * player had no idea why. A mutation that supplies its own onError still
 * overrides this; this is only the floor.
 */
const mutationCache = new MutationCache({
  onError: (error, _vars, _ctx, mutation) => {
    if (isUnauthorized(error)) { redirectToLogin(); return; }
    // Let a mutation opt out when it renders its own inline error UI.
    if (mutation.options.onError) return;
    const message = error instanceof Error ? error.message : String(error);
    toast({
      variant: "destructive",
      title: "That didn't go through",
      description: message.replace(/^HTTP \d+ [^:]*: /, "") || "Please try again.",
    });
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
  mutationCache,
});

// Redirect to login whenever any query gets a 401 (mutations: see mutationCache)
queryClient.getQueryCache().subscribe((event) => {
  if (
    event.type === "updated" &&
    event.action.type === "error" &&
    isUnauthorized(event.action.error)
  ) {
    redirectToLogin();
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/login" component={ProfilePicker} />
      <Route path="/new-career" component={NewCareer} />
      {/* R-09: reached only after a career has been fully retired by the
          fail state — deliberately outside AuthGuard, which would otherwise
          hard-redirect to "/" the instant it notices no active career. */}
      <Route path="/career-end" component={CareerEnd} />
      {/* L-02e: the club was sold. The career is not over — this is where it carries on. */}
      <Route path="/job-market"><JobMarket /></Route>
      {/* Update 1, overnight part 8: Settings, from the sidebar and the title
          screen, so outside the guard (no career needed); its Rules link too. */}
      <Route path="/settings" component={SettingsPage} />
      <Route path="/settings/rules">
        <div className="min-h-screen bg-background p-4 sm:p-8">
          <div className="mx-auto max-w-4xl space-y-3">
            <button type="button" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>← Back</button>
            <Rules />
          </div>
        </div>
      </Route>
      {/* 1.2 D6: the exhibition game, from the title screen: no career needed, and nothing in one changes. */}
      <Route path="/exhibition" component={ExhibitionPage} />
      {/* 1.2 section 38 (Rob, 3 Dec): the Store and the Inventory from the Exhibition, with no career loaded: outside
          the guard (which sends a profile with no career to the title screen). In a career: /store and /inventory below. */}
      <Route path="/exhibition/store"><StorePage exhibition /></Route>
      <Route path="/exhibition/inventory"><InventoryPage exhibition /></Route>
      {/* 1.2 section 27 step 3: against a friend in another house, over Steam */}
      {ONLINE_ON && <Route path="/exhibition/online" component={ExhibitionOnlinePage} />}
      {/* 1.2 section 27 step 5 (28c): twelve teams, a round robin and a final, prize money into the Store */}
      {COMPETITION_ON && <Route path="/exhibition/competition" component={ExhibitionCompetitionPage} />}
      <Route path="/exhibition/court">
        <div style={{ position: "fixed", inset: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <ThreeDCourt />
        </div>
      </Route>
      {/* Court page rendered outside Shell — full viewport, no sidebar */}
      <Route path="/court">
        <AuthGuard>
          {/* N-30: pinned to the window's edges, not 100vw x 100vh: 100vw counts a
              page scrollbar too, so the court could be wider than the window and
              the Leave match bar cut off at both ends. */}
          <div style={{ position: "fixed", inset: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <ThreeDCourt />
          </div>
        </AuthGuard>
      </Route>
      <Route>
        <AuthGuard>
          <Shell>
            <Switch>
              {/* ── Primary hub routes (sidebar links) ── */}
              <Route path="/"            component={Dashboard}    />
              {/* Update 1, item 4b: the Day 1 draft (not forced: the Dashboard warns, the calendar waits). */}
              <Route path="/day1-draft"  component={Day1Draft}    />
              <Route path="/preseason"   component={Preseason}    />
              <Route path="/team"        component={TeamHub}      />
              <Route path="/players"     component={PlayerMarket} />
              <Route path="/staff"       component={StaffHub}     />
              <Route path="/world-tour"  component={WorldTourHub} />
              <Route path="/continental" component={ContinentalHub} />
              <Route path="/olympics"    component={OlympicsHub}  />
              <Route path="/club"        component={ClubHub}      />
              <Route path="/finances"    component={Finances}     />
              <Route path="/store"><StorePage /></Route>
              <Route path="/inventory"><InventoryPage /></Route>
              <Route path="/clubs"       component={ClubsPage}    />
              <Route path="/clubs/:id"   component={ClubDetailPage} />
              <Route path="/career"      component={CareerHub}    />

              {/* ── Backward-compatible leaf routes ── */}
              <Route path="/matches"            component={Matches}           />
              <Route path="/training"           component={Training}          />
        <Route path="/rules"               component={Rules}              />
              <Route path="/contracts"          component={Contracts}         />
              <Route path="/staff-market"       component={StaffMarket}       />
              <Route path="/medical"            component={MedicalCentre}     />
              <Route path="/leaderboard"        component={Leaderboard}       />
              <Route path="/trophy-cabinet"     component={TrophyCabinet}     />
              <Route path="/facilities"         component={Facilities}        />
              <Route path="/wellbeing"          component={Wellbeing}         />
              <Route path="/youth-academy"      component={YouthAcademy}      />
              <Route path="/continental-scouting" component={ContinentalScouting} />
              <Route path="/achievements"       component={Achievements}      />
              <Route path="/medical-market"     component={MedicalMarket}     />
              <Route path="/career-management"  component={CareerManagement}  />
              <Route path="/profile"            component={ManagerProfile}    />
              <Route path="/manager-contract"   component={ManagerContract}   />
              <Route path="/career-history"     component={CareerHistory}     />
              <Route path="/league-ladders"     component={LeagueLadders}     />

              {/* Competition — Continental */}
              <Route path="/competition/regional-overview"    component={RegionalOverview}    />
              <Route path="/competition/regional-fixtures"    component={RegionalFixtures}    />
              <Route path="/competition/regional-results"     component={RegionalResults}     />
              <Route path="/competition/regional-ladders"     component={RegionalLadders}     />
              <Route path="/competition/continental-pools"    component={ContinentalPools}    />
              <Route path="/competition/promotion-relegation" component={PromotionRelegation} />
              <Route path="/competition/regional-history"     component={RegionalHistory}     />

              {/* Competition — World Tour */}
              <Route path="/competition/qualified-teams"      component={QualifiedTeams}      />
              <Route path="/competition/wt-fixtures"          component={WtFixtures}          />
              <Route path="/competition/wt-results"           component={WtResults}           />
              <Route path="/competition/wt-ladder"            component={WtLadder}            />
              <Route path="/competition/world-finals"         component={WorldFinals}         />
              <Route path="/competition/wt-history"           component={WtHistory}           />

              {/* Competition — Olympics */}
              <Route path="/competition/national-squads"      component={NationalSquads}      />
              <Route path="/competition/olympic-schedule"     component={OlympicSchedule}     />
              {/* 1.1.3 (A4c): while he coaches a nation */}
              <Route path="/national-team"                    component={NationalTeam}        />

              <Route path="/annual-calendar" component={AnnualCalendar} />

              <Route component={NotFound} />
            </Switch>
          </Shell>
        </AuthGuard>
      </Route>
    </Switch>
  );
}

/**
 * 1.2 section 27 step 3: a friend who joins from Steam's friends list (Join Game) lands on the online screen, from
 * wherever he was in the game (electron/online.js joins the lobby and says so).
 */
function OnlineJoinListener() {
  const [, navigate] = useLocation();
  useEffect(() => window.vbeOnline?.onEvent((ev) => { if (ev.type === "joined") navigate("/exhibition/online"); }), [navigate]);
  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LightboxProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            {/* R-79: above the top <Switch>, so the one <audio> element is never
                unmounted by a route change and the music plays straight through
                a navigation. Inside WouterRouter because the provider reads the
                location itself to duck the volume on /court. */}
            <MusicProvider>
              <Router />
              {ONLINE_ON && <OnlineJoinListener />}
            </MusicProvider>
          </WouterRouter>
          <Toaster />
        </LightboxProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
