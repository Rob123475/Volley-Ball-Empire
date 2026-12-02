# Online with a mate over Steam: what it costs (section 27 step 3, 2 Dec 2026)

**Answer: nothing ongoing.** Everything online play needs is part of Steamworks, which the game already has as a Steam app (5233750). Valve's pages state no fee, quota or bandwidth charge for the two pieces it uses, and no rented server or outside account is needed. Read from Valve's Steamworks documentation on 2 Dec (links below). No network code is written yet, and none will be until Rob has read this page.

| What it needs | Steam's piece | Cost | Limits Valve states |
|---|---|---|---|
| Finding the friend, the invite, a chat line | Lobbies (`ISteamMatchmaking`), invite through the Steam friends list | None stated | Up to 250 people in a lobby; it disappears when the last one leaves |
| The match traffic, house to house | Steam's player-to-player networking, relayed over Valve's own network when the two PCs can't connect directly | None stated | "Rate-limited" with no number given; a 1 v 1 match sends a few hundred bytes a second |
| The test before release | A private beta branch with a password | None stated | Rob's yes needed before anything is uploaded |
| A friend's copy | The game on Steam: he owns it, or Rob gives him a key | Rob's own keys, free | Online works only for people who have the game on Steam |

**What is not used, and why that matters:**
- **No dedicated or rented server.** One of the two PCs hosts the match. The other sends only the presses, and both engines play the same match, as the 28 Nov two-engine proof does.
- **Unity's paid online services are not used** (Relay, Lobby, Netcode's cloud). They have free tiers but bill above them.
- **Nothing that keeps a competition online over days.** Section 24's three-league competition is parked; it would need somewhere to keep the table, and this page does not cover it.

**One thing to know (not a cost):** the networking calls in the game's Steam library, steamworks.js 0.4.0, use Steam's older player-to-player API. Valve marks it "deprecated" but it still works and still goes through the relay. If Valve ever removes it, the newer API (`ISteamNetworkingMessages`) uses the same relay at the same price, nothing. The step-3 code will keep the network in one small file so that swap is a few hours' work.

**How it will be built (the plan, not started):**
- The network lives in the game's Electron process, where Steam is already connected for the achievements. The WebGL court gets the friend's presses from it, as it gets everything else from the game.
- The match is "lockstep": each PC sends its own presses a few steps ahead, and both engines move on only when both have them. If the two engines ever disagree, a check every second shows it.
- The same lobby and match code later carry 28b's two choices online (same team, or a team each) and section 24, so nothing is torn out.

**What step 3 needs from Rob, when it is ready:**
1. A yes to upload a build to a private beta branch (no upload before it).
2. A friend in another house, with the game on Steam.

Until then the build is tested on one PC with two Steam accounts where that can be done, and otherwise with the network faked inside one PC.

**Sources (Valve, Steamworks documentation, read 2 Dec 2026):**
- partner.steamgames.com/doc/features/multiplayer/networking ("All P2P connections are automatically relayed over the Valve backbone when appropriate")
- partner.steamgames.com/doc/features/multiplayer/steamdatagramrelay (the relay "can be used for both peer-to-peer traffic and dedicated servers")
- partner.steamgames.com/doc/features/multiplayer/matchmaking (the lobbies, up to 250 users)
- partner.steamgames.com/doc/api/ISteamNetworking (the older API: deprecated; relay allowed by default)
- partner.steamgames.com/doc/store/application/branches (password-protected beta branches)

Not read: Steamworks' partner agreement and the Steam Direct fee page. The fee is a one-off per app and was paid when the game went on Steam.
