# 13a: every box on the React screens ends at 12 px corners

Rob's ruling: round the corners of every square-edged box on every screen, one corner radius
throughout, the one the court's Settings panel already uses (`pages/court.tsx`,
`data-testid="court-settings-overlay"`, `borderRadius: 12`). This file covers the React
front end only (`artifacts/beach-volleyball/src`); the Unity court's own on-screen boxes are
handled separately.

**The radius.** The theme sets `--radius: .75rem` (12 px) and maps `--radius-lg` to it, so
Tailwind's `rounded-lg` is exactly 12 px. Compiled with the project's own Tailwind 4.3.0 and
`src/index.css`, the classes resolve to: `rounded` 0.25rem (4 px), `rounded-sm`
`calc(var(--radius) - 4px)` (8 px), `rounded-md` `calc(var(--radius) - 2px)` (10 px),
`rounded-lg` `var(--radius)` (12 px), `rounded-xl` `calc(var(--radius) + 4px)` (16 px),
`rounded-2xl` 1rem (16 px). Every box changed below now uses `rounded-lg`, or
`borderRadius: 12` where the box is styled inline.

**How the boxes were found.** Every `className` string in `src/pages` and `src/components`
was scanned (a script, not by eye alone) for elements drawn as boxes (a background, a full
border or a shadow) whose corners were square or not `rounded-lg`, and every inline `style`
with a `background`, `border` or `borderRadius`. Each hit was then read in place and sorted
into box (changed) or not-a-box (left: buttons, inputs, selects, badges, pills, icon tiles,
swatches, menu items, progress bars). Square boxes with no radius at all turned out to be
`<Card>`s (rounded by the Card primitive), page backgrounds, or strips inside a container
that already clips its corners, so every change below is a box that was on 4, 6, 8, 10 or 16 px, or square below 640 px wide.

**Nothing else changed:** only the radius class or value on each line; no layout, colour,
spacing or wording. 234 lines in 66 files, 234 insertions and 234 deletions.

## Boxes changed, by screen

| Screen | Boxes |
|---|---|
| Achievements (/achievements) | 3 |
| Career history (/career-history) | 2 |
| Career management (/career-management) | 17 |
| Career over (/career-end) | 2 |
| Continental scouting (/continental-scouting) | 7 |
| Dashboard (/) | 23 |
| Exhibition (/exhibition) | 1 |
| Facilities (/facilities) | 4 |
| Finances (/finances) | 7 |
| Leaderboard (/leaderboard) | 7 |
| League ladders (/league-ladders) | 7 |
| Manager contract (/manager-contract) | 14 |
| Manager profile (/profile) | 11 |
| Manager records (tab of Career hub, /career) | 1 |
| Matches (/matches) | 8 |
| Medical centre (/medical) | 2 |
| Medical market (/medical-market) | 1 |
| National squads (/competition/national-squads) | 2 |
| National team (/national-team) | 1 |
| New career (/new-career) | 7 |
| Olympic qualifiers (tab of Olympics hub, /olympics) | 3 |
| Olympic schedule (/competition/olympic-schedule) | 5 |
| Player market (/players) | 1 |
| Profile picker (/login) | 2 |
| Promotion and relegation (/competition/promotion-relegation) | 2 |
| Qualified teams (/competition/qualified-teams) | 2 |
| Regional history (/competition/regional-history) | 3 |
| Regional ladders (/competition/regional-ladders) | 3 |
| Regional overview (/competition/regional-overview) | 3 |
| Rules (/rules, /settings/rules) | 4 |
| Staff (tab of Staff hub, /staff) | 1 |
| Staff market (/staff-market) | 1 |
| Team (tab of Team hub, /team) | 5 |
| Training (/training) | 4 |
| Trophy cabinet (/trophy-cabinet) | 4 |
| Wellbeing (/wellbeing) | 2 |
| World finals (/competition/world-finals) | 3 |
| World Tour history (/competition/wt-history) | 2 |
| World Tour ladder (/competition/wt-ladder) | 2 |
| Youth academy (/youth-academy) | 10 |
| Youth loans (tab of Team hub, /team) | 4 |
| Shared: board confidence widgets (Dashboard /, Manager contract /manager-contract) | 2 |
| Shared: career options menu (Dashboard /) | 1 |
| Shared: career wizard fields (New career /new-career, Career management /career-management) | 4 |
| Shared: error screen (any screen that crashes) | 2 |
| Shared: medal ceremony dialog (app shell, any screen) | 1 |
| Shared: music bar (sidebar, Profile picker /login) | 1 |
| Shared: picture lightbox (player and staff portraits) | 1 |
| Shared: retire modal (Career management, Manager profile, career options menu) | 9 |
| Shared: title / sign-in gate (App shell) | 1 |
| Shared: transfers panel (Dashboard /, Team hub /team) | 1 |
| Shared: youth player card (Youth academy /youth-academy) | 1 |
| **Total one-off boxes** | **217 lines (218 boxes: finances.tsx:357 holds two placeholders)** |

### Achievements (/achievements)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/achievements.tsx:61 | achievement card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/achievements.tsx:164 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/achievements.tsx:218 | loading placeholder card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Career history (/career-history)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/career-history.tsx:180 | empty-state panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-history.tsx:290 | timeline entry card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Career management (/career-management)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/career-management.tsx:154 | selectable career card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:220 | list container | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:397 | new-career modal panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:500 | success callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:566 | info box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:592 | summary callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:607 | info box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:630 | empty-state box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:718 | delete-career modal panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:730 | info box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:775 | career slot card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:830 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:838 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:848 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:858 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:911 | new-career slot card (dashed) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-management.tsx:1052 | info callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Career over (/career-end)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/career-end.tsx:44 | career-over panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/career-end.tsx:58 | info box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Continental scouting (/continental-scouting)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/continental-scouting.tsx:195 | region card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:332 | mission card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:367 | duration/cost cell | `rounded` (4 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:623 | warning callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:636 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:675 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/continental-scouting.tsx:678 | empty-state box (dashed) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Dashboard (/)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/dashboard.tsx:121 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:192 | list row card (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:339 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:482 | status strip box | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:511 | hero card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:675 | hero side panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:712 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:728 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:741 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:754 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:772 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:787 | hero stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1063 | quick-link tile (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1140 | trophy panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1175 | trophy tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1331 | notice card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1395 | panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1479 | panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1572 | panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1601 | row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1621 | small callout (green) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1631 | small callout (red) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/dashboard.tsx:1825 | player tile (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Exhibition (/exhibition)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/exhibition.tsx:228 | error callout | `rounded-md` (10 px) | `rounded-lg` (12 px) |

### Facilities (/facilities)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/facilities.tsx:313 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/facilities.tsx:352 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/facilities.tsx:354 | summary banner card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/facilities.tsx:376 | banner stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Finances (/finances)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/finances.tsx:357 | loading placeholders (two Skeletons) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:360 | empty-state box (dashed) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:426 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:429 | empty-state box (dashed) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:514 | confirm modal panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:1474 | sponsor offer card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/finances.tsx:1573 | current sponsor card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Leaderboard (/leaderboard)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/leaderboard.tsx:119 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:120 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:135 | hero banner (image) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:230 | empty-state card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:241 | table card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:404 | podium card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/leaderboard.tsx:495 | highlight card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### League ladders (/league-ladders)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/league-ladders.tsx:120 | ladder table container | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:207 | ladder table container | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:292 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:311 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:519 | table container (scroll) | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:599 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/league-ladders.tsx:636 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Manager contract (/manager-contract)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/manager-contract.tsx:98 | choice card (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:187 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:188 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:189 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:190 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:206 | contract header panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:223 | contract terms panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:274 | amber callout (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:282 | info box (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:288 | error callout (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:330 | rose callout (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:338 | rose callout (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:343 | info box (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/manager-contract.tsx:349 | error callout (dialog) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Manager profile (/profile)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/profile.tsx:72 | stat card | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:174 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:175 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:178 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:181 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:232 | profile header panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:236 | manager portrait image frame | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:238 | manager portrait placeholder frame | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:270 | highlight stat box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:286 | stats grid panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile.tsx:343 | history panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Manager records (tab of Career hub, /career)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/manager-records.tsx:42 | loading placeholder (Skeleton) | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Matches (/matches)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/matches.tsx:299 | next-match banner | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:488 | info row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:510 | result panel | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:546 | warning panel | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:606 | empty-state box (dashed) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:625 | match card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:787 | final callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/matches.tsx:872 | bracket match card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Medical centre (/medical)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/medical.tsx:496 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/medical.tsx:563 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Medical market (/medical-market)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/medical-market.tsx:449 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### National squads (/competition/national-squads)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/national-squads.tsx:55 | stat card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/national-squads.tsx:60 | stat card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### National team (/national-team)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/national-team.tsx:61 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### New career (/new-career)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/new-career.tsx:110 | collapsible section container | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:319 | message panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:354 | message panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:413 | wizard step panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:508 | selected-club callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:602 | wizard step panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/new-career.tsx:629 | crest preview panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Olympic qualifiers (tab of Olympics hub, /olympics)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/olympic-qualifiers.tsx:54 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-qualifiers.tsx:95 | empty-state card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-qualifiers.tsx:99 | list card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Olympic schedule (/competition/olympic-schedule)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/olympic-schedule.tsx:102 | event card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-schedule.tsx:121 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-schedule.tsx:129 | empty-state card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-schedule.tsx:169 | table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/olympic-schedule.tsx:190 | table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Player market (/players)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/players.tsx:406 | warning callout | `rounded-md` (10 px) | `rounded-lg` (12 px) |

### Profile picker (/login)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/profile-picker.tsx:124 | profile list container | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/profile-picker.tsx:200 | new-profile panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Promotion and relegation (/competition/promotion-relegation)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/promotion-relegation.tsx:82 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/promotion-relegation.tsx:98 | table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Qualified teams (/competition/qualified-teams)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/qualified-teams.tsx:110 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/qualified-teams.tsx:133 | table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Regional history (/competition/regional-history)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/regional-history.tsx:62 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-history.tsx:96 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-history.tsx:102 | table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Regional ladders (/competition/regional-ladders)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/regional-ladders.tsx:71 | ladder table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-ladders.tsx:206 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-ladders.tsx:217 | empty-state card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Regional overview (/competition/regional-overview)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/regional-overview.tsx:155 | ladder table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-overview.tsx:261 | summary card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/regional-overview.tsx:272 | empty-state card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Rules (/rules, /settings/rules)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/rules.tsx:350 | rule box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/rules.tsx:376 | rule row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/rules.tsx:402 | tier card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/rules.tsx:439 | rule row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Staff (tab of Staff hub, /staff)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/staff.tsx:633 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Staff market (/staff-market)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/staff-market.tsx:562 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Team (tab of Team hub, /team)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/team.tsx:1170 | row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/team.tsx:1254 | summary tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/team.tsx:1258 | summary tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/team.tsx:1262 | summary tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/team.tsx:1326 | status box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Training (/training)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/training.tsx:390 | selectable drill card (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/training.tsx:642 | selectable drill card (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/training.tsx:780 | tip callout | `rounded` (4 px) | `rounded-lg` (12 px) |
| src/pages/training.tsx:809 | row box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Trophy cabinet (/trophy-cabinet)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/trophy-cabinet.tsx:251 | count box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/trophy-cabinet.tsx:255 | count box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/trophy-cabinet.tsx:259 | count box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/trophy-cabinet.tsx:321 | trophy tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Wellbeing (/wellbeing)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/wellbeing.tsx:281 | note callout | `rounded` (4 px) | `rounded-lg` (12 px) |
| src/pages/wellbeing.tsx:357 | note callout | `rounded` (4 px) | `rounded-lg` (12 px) |

### World finals (/competition/world-finals)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/world-finals.tsx:174 | champion banner | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/world-finals.tsx:183 | runner-up banner | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/world-finals.tsx:213 | bracket table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### World Tour history (/competition/wt-history)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/wt-history.tsx:11 | history table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/wt-history.tsx:60 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### World Tour ladder (/competition/wt-ladder)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/competition/wt-ladder.tsx:40 | ladder table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/competition/wt-ladder.tsx:63 | ladder table card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Youth academy (/youth-academy)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/youth-academy.tsx:247 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:248 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:251 | empty-state box (dashed) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:270 | green callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:304 | amber callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:349 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:371 | youth player card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:421 | stat box | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:490 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-academy.tsx:503 | list card (button) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Youth loans (tab of Team hub, /team)

| file:line | box | old corners | new |
|---|---|---|---|
| src/pages/youth-loans.tsx:77 | loading placeholder (Skeleton) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-loans.tsx:94 | section card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-loans.tsx:158 | section card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/pages/youth-loans.tsx:172 | section card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Shared: board confidence widgets (Dashboard /, Manager contract /manager-contract)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/career/board-confidence-widgets.tsx:34 | board confidence panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/board-confidence-widgets.tsx:82 | board explainer panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Shared: career options menu (Dashboard /)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/career/CareerOptionsMenu.tsx:83 | career options menu panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Shared: career wizard fields (New career /new-career, Career management /career-management)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/career/career-wizard-fields.tsx:232 | nationality dropdown list (custom popover) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/career-wizard-fields.tsx:317 | selectable option card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/career-wizard-fields.tsx:360 | selectable option card (compact) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/career-wizard-fields.tsx:430 | selectable club card (image card) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Shared: error screen (any screen that crashes)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/error-boundary.tsx:45 | error panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |
| src/components/error-boundary.tsx:55 | error details box (pre) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |

### Shared: medal ceremony dialog (app shell, any screen)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/ceremony-dialog.tsx:56 | medal ceremony court frame (iframe in dialog) | borderRadius 8 (8 px) | borderRadius 12 (12 px) |

### Shared: music bar (sidebar, Profile picker /login)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/music/music-bar.tsx:124 | track list dropdown (custom popover) | `rounded-md` (10 px) | `rounded-lg` (12 px) |

### Shared: picture lightbox (player and staff portraits)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/image-lightbox.tsx:339 | enlarged picture frame (unzoomed) | borderRadius 6 (6 px) | borderRadius 12 (12 px) |

### Shared: retire modal (Career management, Manager profile, career options menu)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/career/RetireModal.tsx:43 | stat tile | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:130 | choice card (retire option) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:194 | loading placeholder (box) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:197 | loading placeholder (box) | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:203 | info box | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:216 | warning callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:263 | summary callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:279 | legacy callout | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/career/RetireModal.tsx:360 | modal panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Shared: title / sign-in gate (App shell)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/layout/auth-guard.tsx:220 | sign-in/error panel | `rounded-2xl` (16 px) | `rounded-lg` (12 px) |

### Shared: transfers panel (Dashboard /, Team hub /team)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/transfers-panel.tsx:121 | transfer offer box | `rounded-md` (10 px) | `rounded-lg` (12 px) |

### Shared: youth player card (Youth academy /youth-academy)

| file:line | box | old corners | new |
|---|---|---|---|
| src/components/youth-player-card.tsx:98 | youth player card artwork | borderRadius 4% (about 14 x 19 px at 360 px wide) | borderRadius 12 (12 px) |

## Primitives changed (components/ui) and the screens they reach

| file:line | primitive | old corners | new |
|---|---|---|---|
| src/components/ui/card.tsx:12 | Card | `rounded-xl` (16 px) | `rounded-lg` (12 px) |
| src/components/ui/dialog.tsx:39 | DialogContent | `sm:rounded-lg` (square below 640 px, 12 px above) | `rounded-lg` (12 px) |
| src/components/ui/alert-dialog.tsx:37 | AlertDialogContent | `sm:rounded-lg` (square below 640 px, 12 px above) | `rounded-lg` (12 px) |
| src/components/ui/popover.tsx:22 | PopoverContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/select.tsx:78 | SelectContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/tooltip.tsx:23 | TooltipContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/toast.tsx:26 | Toast | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/skeleton.tsx:9 | Skeleton | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/hover-card.tsx:19 | HoverCardContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/dropdown-menu.tsx:50 | DropdownMenuSubContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/dropdown-menu.tsx:68 | DropdownMenuContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/context-menu.tsx:47 | ContextMenuSubContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/context-menu.tsx:63 | ContextMenuContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/menubar.tsx:95 | MenubarSubContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/menubar.tsx:118 | MenubarContent | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/navigation-menu.tsx:89 | NavigationMenuViewport | `rounded-md` (10 px) | `rounded-lg` (12 px) |
| src/components/ui/command.tsx:18 | Command | `rounded-md` (10 px) | `rounded-lg` (12 px) |

Where they reach:

- **Card** (`rounded-xl` 16 px to 12 px): imported by 31 files, so every `<Card>` on
  Dashboard, Day-1 draft, Preseason, Team, Players, Staff, Staff market, Training, Matches,
  Contracts, Finances, Medical, Medical market, Facilities, Continental scouting, National
  team, Manager records, Trophy cabinet, Wellbeing, Store, Clubs, Job market, Exhibition,
  Rules, Settings and Not found, plus the shared main-sponsor, national-coach,
  scouting-work, transfers and club hall of fame panels.
  Cards that pass their own colours or dashed borders (for example the empty-state Cards in
  `club-hall-of-fame.tsx`, `job-market.tsx`, `team.tsx:1131`) get the 12 px from here, since
  none of them set a radius of their own.
- **DialogContent** and **AlertDialogContent** (`sm:rounded-lg`, square below 640 px wide):
  now `rounded-lg` at every width. Reaches every dialog and confirm box: Dialog in
  Continental scouting, Contracts, Facilities, Manager contract, Matches, Medical, Players,
  Staff, Team, Training, Wellbeing, Youth academy and the shared ceremony, contract-offer,
  gameplay-header, match-action, match-day, season-review, transfers and youth-deal dialogs;
  AlertDialog in Continental scouting, Contracts, the court (leave-match confirm), Medical,
  Medical market, Profile picker, Staff market, Team, Youth loans and Exit game.
- **SelectContent** (the drop-down list of a Select; the trigger is left alone): every
  Select menu (Continental pools, Regional fixtures and results, World Tour fixtures,
  Continental scouting, Matches, Team, Training).
- **PopoverContent**: the colour picker's pop-over (Exhibition and Store).
- **Toast**: every toast notification (the Toaster is mounted in App.tsx).
- **Skeleton** (loading placeholders, `rounded-md` 10 px to 12 px): every loading
  placeholder on every screen (44 uses); most stand in for cards, so they now match the card
  they become. Placeholders that set their own `rounded-xl` / `rounded-2xl` are changed one by
  one in the tables above.
- **TooltipContent**: no screen renders a tooltip today (only `TooltipProvider` is mounted);
  changed so any future tooltip matches.
- **HoverCard, DropdownMenu, ContextMenu, Menubar menus, NavigationMenu viewport, Command**:
  not imported by any screen today; their floating panels changed so a future use matches.

## Deliberately left (and why)

- **Buttons** of every shape, including the large `rounded-xl` call-to-action buttons on
  New career, Profile picker, Career management, Retire modal, error screen and the title
  gate (`auth-guard.tsx:164`, `:178`); the court's Pause / Settings / Leave buttons
  (`court.tsx`, `borderRadius: "6px"`); music-bar transport buttons; contract-length and
  offer choice buttons; `contract-renew-bar.tsx:88`, `team.tsx:1379`, `day1-draft.tsx:187`.
- **Inputs, selects' triggers and native selects**: text inputs on New career, Career
  management and Profile picker (`rounded-xl`), the native `<select>`s and search inputs on
  Team, Staff, Store, Clubs, Exhibition, Day-1 draft and the competition pages
  (`rounded-md`, the same as the Input primitive), the nationality drop-down trigger
  (`career-wizard-fields.tsx:219`), colour inputs.
- **Badges and pills**: the OVR / rating badges on portrait cards (`medical.tsx:265`,
  `medical-market.tsx:137`, `:145`, `staff.tsx:127`, `staff-market.tsx:140`, `:152`), the
  "off" badge (`staff-off-badge.tsx`), status chips (`team.tsx:654`, `:741`,
  `medical-market.tsx:299`, `staff-market.tsx:313`, `:318`), the calendar bar chips
  (`calendar-panel.tsx:200`, `:205`), the context pills on Career management
  (`career-management.tsx:422`, `:428`), perk-picker chips, the `<code>` chip on the court's
  "not available" screen.
- **Icon tiles** (fixed small squares holding one icon, 36 to 64 px, like avatars): e.g.
  `dashboard.tsx:1150`, `:1403`, `:1484`, `:1581`, `career-management.tsx:403`, `:721`,
  `:918`, `:1041`, `manager-contract.tsx:69`, `:106`, `:207`, `:263`, `:318`,
  `matches.tsx:548`, `profile.tsx:73`, `:136`, `career-end.tsx:45`, `career-history.tsx:181`,
  `RetireModal.tsx:110`, `:179`, `:254`, `leaderboard.tsx:499`, `trophy-cabinet.tsx:135`,
  `gameplay-header.tsx:110`, and the club crest (`club-crest.tsx:176`).
- **Swatches, flags and small thumbnails**: colour swatches (`colour-picker.tsx`,
  `career-wizard-fields.tsx:109`), flags (`flag.tsx`, 2 px), the exhibition kit and venue
  thumbnails (`exhibition.tsx:77`, `:101`), the legend ticks on Regional overview, the
  number squares on ladders (`league-ladders.tsx:177`, `regional-overview.tsx:99`), the
  youth card's stat-bar segments (`youth-player-card.tsx`, 1 and 2 px).
- **Menu items and highlights inside a box**: Career options menu rows
  (`CareerOptionsMenu.tsx:105`, `:123`), music-bar track rows, sidebar nav links
  (`shell.tsx:278`), annual-calendar event rows (`annual-calendar.tsx:111`), the shadcn
  `rounded-sm` close X and item highlights.
- **Bars and tracks**: the form-guide segments on the Dashboard (`dashboard.tsx:1867`,
  `rounded-sm`), progress bars and slider tracks.
- **Annual calendar day cells** (`annual-calendar.tsx:161`, 32 px cells of a month grid with
  a 4 px radius): grid cells, not boxes; rounding them to 12 px would make each day a
  near-circle.
- **"Fully Upgraded" on Facilities** (`facilities.tsx:527`): a dashed stand-in that takes the
  Upgrade button's place at the same size and radius as the button.
- **Full-bleed bars and backgrounds**: page backgrounds (`min-h-screen bg-...`), the sidebar,
  the mobile top bar (`shell.tsx:334`), the gameplay header (`gameplay-header.tsx:98`), the
  court's leave bar (`court-leave-bar`, full width of the window) and the court's
  "Loading the 3D court…" strip. That strip (`court.tsx`, the `!unityLoaded` block under the
  iframe) is a full-width bar along the bottom edge of the window with a top border, not a
  floating box; rounding it would leave notches at the window's bottom corners. If it should
  float as a box instead, that is a layout change (inset it, then `borderRadius: 12`), which
  this pass did not make.
- **The Sheet** (`components/ui/sheet.tsx`, the mobile navigation drawer in `shell.tsx`): it
  runs the full height of the window against its edge, like the sidebar it replaces.
- **Already 12 px**: the court's PAUSED box and Settings panel (`borderRadius: 12`), the
  Alert and chart tooltip primitives, Tabs list, and every box that already used
  `rounded-lg`.
- **Unused primitives not changed**: Drawer (bottom sheet, edge-anchored), Sidebar inset,
  Menubar root bar, Field set, Item, Input group (none is imported by any screen).

## Line endings

All 66 files are stored LF in git. 23 of them were CRLF in the working tree while git's
cached stat kept them showing clean (`git ls-files --eol` reported `i/lf w/crlf`), so the
first edit surfaced the whole file as changed. Those 23 were rewritten CRLF to LF only, to
match what git holds; `git ls-files --eol` now reports `i/lf w/lf` for all 66, and
`git diff --stat` shows 234 insertions and 234 deletions, one line per change.

## Harness pins

None. `harness/*.mjs` contains no `rounded`, `sm:rounded-lg` or `borderRadius` string (the
only hits for "rounded" are prose about money and fatigue rounding). Two proof scripts
outside the harness look for elements by class: `scripts/webgl-proof/senior-cards-proof.mjs`
and `scripts/webgl-proof/staff-portraits-proof.mjs` match `[class*="rounded"]` and
`img.rounded-full`; both still match after this change (`rounded-lg` contains "rounded",
`rounded-full` was not touched).

## Checks

- Typecheck: `node ../../node_modules/typescript/bin/tsc -p tsconfig.json --noEmit` from
  `artifacts/beach-volleyball` (the package's `typecheck` script): exit 0, no errors.
- Not run: the full harness and the build (not part of this pass), and no screen was looked
  at in a browser; the change is class and inline-value only.
- Nothing committed.
