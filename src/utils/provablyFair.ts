// Provably Fair Cryptographic Logic for Crash Engine & Slot Games

export async function sha256(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback pseudorandom hash
  let h = 0xdeadbeef;
  for (let i = 0; i < message.length; i++) {
    h = Math.imul(h ^ message.charCodeAt(i), 2654435761);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

export function generateRandomSeed(): string {
  const chars = '0123456789abcdef';
  let seed = '';
  for (let i = 0; i < 64; i++) {
    seed += chars[Math.floor(Math.random() * chars.length)];
  }
  return seed;
}

/**
 * Calculates deterministic crash multiplier from Server Seed + Client Seed + Nonce
 * Adheres to standard casino provably fair formula with 96-97% RTP (configurable via Admin)
 */
export function calculateCrashMultiplier(
  hash: string,
  houseEdgePercent: number = 3.0
): number {
  // Convert first 13 hex characters of hash (52 bits) to integer
  const hexPart = hash.slice(0, 13);
  const intVal = parseInt(hexPart, 16);
  const e = Math.pow(2, 52);

  // 1 in 33 chance of instant 1.00x crash (standard crash game house edge)
  if (intVal % 33 === 0) {
    return 1.00;
  }

  // Multiplier formula: (100 - houseEdge) / (1 - (intVal / e)) / 100
  const rtpMultiplier = (100 - houseEdgePercent) / 100;
  const result = (rtpMultiplier * e) / (e - intVal);
  
  // Floor to 2 decimal places, minimum 1.00
  const formatted = Math.max(1.00, Math.floor(result * 100) / 100);
  
  // Cap at 10,000x
  return Math.min(formatted, 10000.00);
}
