/** Token bucket: allows short bursts, then a steady rate. */
export class RateLimiter<Key> {
  private readonly buckets = new Map<Key, { tokens: number; at: number }>();

  constructor(private readonly limit: { burst: number; perSecond: number }) {}

  take(key: Key, now = Date.now()): boolean {
    const { burst, perSecond } = this.limit;
    const bucket = this.buckets.get(key) ?? { tokens: burst, at: now };
    bucket.tokens = Math.min(burst, bucket.tokens + ((now - bucket.at) / 1000) * perSecond);
    bucket.at = now;
    this.buckets.set(key, bucket);
    if (bucket.tokens < 1) return false;
    bucket.tokens--;
    return true;
  }

  forget(key: Key) {
    this.buckets.delete(key);
  }

  /** Drops buckets that have been full again for a while. */
  prune(now = Date.now()) {
    const { burst, perSecond } = this.limit;
    for (const [key, { at }] of this.buckets) {
      if (((now - at) / 1000) * perSecond >= burst) this.buckets.delete(key);
    }
  }
}
