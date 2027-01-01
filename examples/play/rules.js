// The rules that move two of the levels.
// Drift Attribution: src/policy/retraining_policy.py
export const POLICY = { windows: 2, psi: 0.25, severe: 5, drop: 0.01 };
const harmful = w => w.max_psi > POLICY.psi && w.num_severe >= POLICY.severe && w.perf_drop >= POLICY.drop;
export function shouldRetrain(history) {
  if (history.length < POLICY.windows) return false;
  return history.slice(-POLICY.windows).every(harmful);
}
export { harmful };

// PenTesting pipeline: the six stages a finding goes through, in plain words
export const STAGES = ['gather', 'judge', 'test', 'connect', 'fix', 'report'];
