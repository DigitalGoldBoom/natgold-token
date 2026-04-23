/**
 * Fig 5.1 anchor for the benchmark page. Just the image —
 * every spec is already baked into the rendered figure.
 */
export function BenchmarkAnchor() {
  return (
    <div className="sc-card" style={{ padding: 0, overflow: 'hidden' }}>
      <img
        src="/fig-05-1-benchmark.png"
        alt="Figure 5.1 — The Benchmark One Million Ounce Verified Gold Deposit"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />
    </div>
  );
}
