let attempts = 0;

// Synthetic, deterministic network simulation. Every second call fails.
export async function saveAddress() {
  attempts += 1;
  const current = attempts;
  await new Promise((resolve) => setTimeout(resolve, 1000));
  if (current % 2 === 0) throw new Error('Simulated failure');
  return { saved: true };
}
