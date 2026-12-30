export function buildInningsCard(balls, inningsNumber) {
  const innBalls = balls.filter((b) => b.innings_number === inningsNumber);
  const batters = new Map();
  const bowlers = new Map();
  const battingOrder = [];
  const bowlingOrder = [];

  innBalls.forEach((b) => {
    if (!batters.has(b.batsman_id)) {
      batters.set(b.batsman_id, { id: b.batsman_id, name: b.batsman_name, runs: 0, balls: 0, fours: 0, sixes: 0, out: false, dismissal: "" });
      battingOrder.push(b.batsman_id);
    }
    const bat = batters.get(b.batsman_id);
    const legal = !["wide", "no_ball"].includes(b.extra_type);
    const countsForBat = legal && !["bye", "leg_bye"].includes(b.extra_type);
    if (countsForBat) {
      bat.runs += b.runs_off_bat;
      if (b.runs_off_bat === 4) bat.fours += 1;
      if (b.runs_off_bat === 6) bat.sixes += 1;
    }
    if (legal) bat.balls += 1;

    if (!bowlers.has(b.bowler_id)) {
      bowlers.set(b.bowler_id, { id: b.bowler_id, name: b.bowler_name, balls: 0, runs: 0, wickets: 0 });
      bowlingOrder.push(b.bowler_id);
    }
    const bowl = bowlers.get(b.bowler_id);
    if (legal) bowl.balls += 1;
    bowl.runs += ["bye", "leg_bye"].includes(b.extra_type) ? b.runs_off_bat : b.total_runs;

    if (b.is_wicket) {
      const outBatter = batters.get(b.out_player_id) || batters.get(b.batsman_id);
      if (outBatter) {
        outBatter.out = true;
        outBatter.dismissal = b.wicket_type || "out";
      }
      if (b.wicket_type !== "run_out") bowl.wickets += 1;
    }
  });

  return {
    batters: battingOrder.map((id) => batters.get(id)),
    bowlers: bowlingOrder.map((id) => bowlers.get(id)),
  };
}

export function oversDisplay(balls) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}
