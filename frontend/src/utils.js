export function crr(runs, balls) {
  if (!balls) return "0.00";
  return ((runs / balls) * 6).toFixed(2);
}

export function rrr(target, runs, ballsLeft) {
  if (!ballsLeft) return "-";
  const remaining = target - runs;
  if (remaining <= 0) return "0.00";
  return ((remaining / ballsLeft) * 6).toFixed(2);
}
