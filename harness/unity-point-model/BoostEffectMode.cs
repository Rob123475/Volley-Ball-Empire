using System;
using System.Globalization;
using System.Text;

// "boost-effect" mode, 1.2 section 13a (Rob, 30 Nov: "measure boost"): what one boost does in an Auto match.
//   dotnet run -- boost-effect <matches> <seed> <shift,shift,...> <chance> [<chance> ...]
// For each game chance and each per-point shift (the first is meant to be the game's own, BoostClock.AttackShift
// or DefenceShift; the rest are strengths to show Rob), matches are played with Unity's own BoostClock.cs (3 points
// on, 5 off, a press counting from the next serve) and PointModel.cs, under three ways of using it:
//   none   never pressed;
//   once   pressed once, before the match's first serve (3 boosted points in the match);
//   ready  pressed every time it is ready;
//   set    pressed once a set, before the set's first serve (a proposal: stronger, but rationed).
// Counted per way: matches won, points played with the boost on, and the points the boost itself turned (its draw
// fell in [chance, chance + shift): lost without it, won with it), so "the boost won that point" is exact.
public static class BoostEffectMode
{
    public static int Run(string[] args)
    {
        int n = int.Parse(args[1], CultureInfo.InvariantCulture);
        int seed = int.Parse(args[2], CultureInfo.InvariantCulture);
        string[] shiftText = args[3].Split(',');
        string[] ways = { "none", "once", "ready", "set" };
        StringBuilder sb = new StringBuilder();
        sb.Append("{\"activePoints\":").Append(BoostClock.ActivePoints)
          .Append(",\"cooldownPoints\":").Append(BoostClock.CooldownPoints)
          .Append(",\"attackShift\":").Append(BoostClock.AttackShift.ToString("R", CultureInfo.InvariantCulture))
          .Append(",\"defenceShift\":").Append(BoostClock.DefenceShift.ToString("R", CultureInfo.InvariantCulture))
          .Append(",\"matches\":").Append(n)
          .Append(",\"results\":[");
        bool firstRow = true;
        for (int a = 4; a < args.Length; a++)
        {
            double chance = double.Parse(args[a], CultureInfo.InvariantCulture);
            for (int s = 0; s < shiftText.Length; s++)
            {
                double shift = double.Parse(shiftText[s], CultureInfo.InvariantCulture);
                for (int w = 0; w < ways.Length; w++)
                {
                    Random rng = new Random(seed * 131 + a * 17 + s * 7 + w);
                    long wins = 0, points = 0, boosted = 0, turned = 0;
                    for (int i = 0; i < n; i++)
                    {
                        BoostClock clock = new BoostClock();
                        MatchScore m = new MatchScore();
                        bool pressed = false;
                        int pressedInSet = -1;
                        while (!m.IsOver)
                        {
                            bool want = ways[w] == "ready" || (ways[w] == "once" && !pressed) || (ways[w] == "set" && pressedInSet != m.SetNumber);
                            if (clock.Ready && want && clock.TryActivate(BoostMode.Attack))   // the clock only times it; the shift is this row's
                            {
                                pressed = true;
                                pressedInSet = m.SetNumber;
                            }
                            clock.OnServe();
                            bool on = clock.InPlay != BoostMode.Normal;
                            double u = rng.NextDouble();
                            double sh = on ? shift : 0.0;
                            bool won = PointModel.HomeWinsPoint(chance, sh, u);
                            points++;
                            if (on)
                            {
                                boosted++;
                                if (won && !PointModel.HomeWinsPoint(chance, 0.0, u)) turned++;
                            }
                            m.AddPoint(won);
                            clock.OnPointPlayed();
                        }
                        if (m.HomeWon) wins++;
                    }
                    if (!firstRow) sb.Append(',');
                    firstRow = false;
                    sb.Append("{\"chance\":").Append(chance.ToString("R", CultureInfo.InvariantCulture))
                      .Append(",\"shift\":").Append(shift.ToString("R", CultureInfo.InvariantCulture))
                      .Append(",\"way\":\"").Append(ways[w]).Append('"')
                      .Append(",\"wins\":").Append(wins)
                      .Append(",\"points\":").Append(points)
                      .Append(",\"boosted\":").Append(boosted)
                      .Append(",\"turned\":").Append(turned).Append('}');
                }
            }
        }
        sb.Append("]}");
        Console.WriteLine(sb.ToString());
        return 0;
    }
}
