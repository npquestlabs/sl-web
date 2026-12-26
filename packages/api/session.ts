export type Tokens = {
  access: string;
  refresh: string;
  /** Seconds until `access` expires */
  expiresIn?: number;
};

/** The server said no: this refresh token will never work again */
export class RefreshDenied extends Error {}

/** One refresh at a time across every open tab, where the browser can do it */
export type Lock = <T>(run: () => Promise<T>) => Promise<T>;

type Options = {
  exchange: (refreshToken: string) => Promise<Tokens>;
  storage: () => Storage;
  lock?: Lock;
  now?: () => number;
  keys?: { access: string; refresh: string };
};

/** Renew this long before expiry, so a request never sets off with a dying token */
const EARLY_MS = 30_000;

/**
 * The signed-in session, kept in localStorage and shared by all tabs.
 *
 * A refresh token works once: using it twice makes the server suspect a stolen
 * copy and end the session. So only one refresh runs at a time, and whoever
 * waited picks up the tokens it stored instead of sending the old one again.
 */
export class Session {
  private renewing: Promise<boolean> | null = null;
  private endListeners = new Set<() => void>();
  private keys: { access: string; refresh: string; expiresAt: string };
  private now: () => number;

  constructor(private options: Options) {
    const keys = options.keys ?? {
      access: 'access_token',
      refresh: 'refresh_token',
    };
    this.keys = { ...keys, expiresAt: `${keys.access}_expires_at` };
    this.now = options.now ?? Date.now;
  }

  private read(key: string) {
    return this.options.storage().getItem(key);
  }

  get access() {
    return this.read(this.keys.access);
  }

  get refresh() {
    return this.read(this.keys.refresh);
  }

  get exists() {
    return Boolean(this.access || this.refresh);
  }

  save({ access, refresh, expiresIn }: Tokens) {
    const storage = this.options.storage();
    storage.setItem(this.keys.access, access);
    storage.setItem(this.keys.refresh, refresh);
    if (expiresIn) {
      storage.setItem(
        this.keys.expiresAt,
        String(this.now() + expiresIn * 1000),
      );
    } else {
      storage.removeItem(this.keys.expiresAt);
    }
  }

  clear() {
    const storage = this.options.storage();
    for (const key of Object.values(this.keys)) storage.removeItem(key);
  }

  /** Called when the session is over without the user asking, here or in another tab */
  onEnd(listener: () => void) {
    this.endListeners.add(listener);
    return () => void this.endListeners.delete(listener);
  }

  /** Another tab changed localStorage: wire this to the window's `storage` event */
  handleStorage(event: Pick<StorageEvent, 'key' | 'newValue'>) {
    if (event.key === this.keys.refresh && event.newValue === null) {
      this.announceEnd();
    }
  }

  /** An access token fit to send, renewed first if it is about to expire */
  async freshAccess(): Promise<string | null> {
    const access = this.access;
    const expiresAt = Number(this.read(this.keys.expiresAt));
    const expiring = expiresAt > 0 && expiresAt - this.now() < EARLY_MS;
    if (this.refresh && (!access || expiring)) await this.renew(access);
    return this.access;
  }

  /**
   * Replaces the access token `stale`. False means the session is over. Throws
   * if the server can't be reached: the session may be fine, so it is kept.
   */
  renew(stale: string | null): Promise<boolean> {
    if (this.access && this.access !== stale) return Promise.resolve(true);
    const lock: Lock = this.options.lock ?? ((run) => run());
    this.renewing ??= lock(() => this.swap(stale)).finally(() => {
      this.renewing = null;
    });
    return this.renewing;
  }

  private async swap(stale: string | null): Promise<boolean> {
    // Another tab may have renewed while we waited for the lock
    if (this.access && this.access !== stale) return true;

    const sent = this.refresh;
    if (!sent) return this.end();

    try {
      const tokens = await this.options.exchange(sent);
      // Signed out (or in again) meanwhile: those tokens win over ours
      if (this.refresh !== sent) return this.exists;
      this.save(tokens);
      return true;
    } catch (error) {
      if (!(error instanceof RefreshDenied)) throw error;
      // Without cross-tab locks another tab can win the race: use its tokens
      if (this.refresh && this.refresh !== sent) return true;
      return this.end();
    }
  }

  private end(): false {
    this.clear();
    this.announceEnd();
    return false;
  }

  private announceEnd() {
    for (const listener of [...this.endListeners]) listener();
  }
}
