import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { CoreService } from './coreService';

class MemoryStorage {
  private map = new Map<string, string>();
  getItem = (k: string) => this.map.get(k) ?? null;
  setItem = (k: string, v: string) => void this.map.set(k, v);
  removeItem = (k: string) => void this.map.delete(k);
}

type Reply = { status: number; data?: unknown } | 'offline';
type Call = { url: string; token?: string; body: any };

/** A pretend server; `calls` records what reached it */
function setup(answer: (call: Call) => Reply | Promise<Reply>) {
  const calls: Call[] = [];
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const call: Call = {
      url: String(config.url),
      token: config.headers
        .get('Authorization')
        ?.toString()
        .replace('Bearer ', ''),
      body: config.data ? JSON.parse(config.data) : undefined,
    };
    calls.push(call);
    const reply = await answer(call);
    if (reply === 'offline')
      throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    const response = {
      status: reply.status,
      data: reply.data,
      statusText: '',
      headers: {},
      config,
    };
    if (reply.status >= 400)
      throw new AxiosError('bad', undefined, config, null, response);
    return response;
  };
  const service = new CoreService({ adapter });
  const ended = vi.fn();
  service.onSessionEnd(ended);
  return { service, calls, ended };
}

const tokens = (n: number, expiresIn = 900) => ({
  access: `a${n}`,
  refresh: `r${n}`,
  expiresIn,
});
const isRefresh = (c: Call) => c.url === '/auth/refresh';

beforeEach(() => vi.stubGlobal('localStorage', new MemoryStorage()));

describe('session refresh', () => {
  it('renews after a 401 and repeats the request, body included', async () => {
    const { service, calls, ended } = setup((c) => {
      if (isRefresh(c)) return { status: 200, data: { tokens: tokens(2) } };
      return c.token === 'a2'
        ? { status: 200, data: { id: 'x' } }
        : { status: 401, data: { error: 'Invalid token' } };
    });
    service.session.save(tokens(1));

    expect(await service.post('/complexes', { name: 'Osu' })).toEqual({
      id: 'x',
    });
    expect(calls.map((c) => c.url)).toEqual([
      '/complexes',
      '/auth/refresh',
      '/complexes',
    ]);
    expect(calls[1]!.body).toEqual({ refreshToken: 'r1' });
    expect(calls[2]!.body).toEqual({ name: 'Osu' });
    expect(service.session.refresh).toBe('r2');
    expect(ended).not.toHaveBeenCalled();
  });

  it('renews before sending when the token is about to expire', async () => {
    const { service, calls } = setup((c) =>
      isRefresh(c)
        ? { status: 200, data: { tokens: tokens(2) } }
        : { status: 200, data: {} },
    );
    service.session.save(tokens(1, 10));
    await service.get('/units');
    expect(calls.map((c) => [c.url, c.token])).toEqual([
      ['/auth/refresh', undefined],
      ['/units', 'a2'],
    ]);
  });

  it('uses the refresh token once when many requests fail together', async () => {
    const { service, calls } = setup((c) => {
      if (isRefresh(c)) return { status: 200, data: { tokens: tokens(2) } };
      return c.token === 'a2'
        ? { status: 200, data: {} }
        : { status: 401, data: {} };
    });
    service.session.save(tokens(1));
    await Promise.all(['/a', '/b', '/c', '/d'].map((url) => service.get(url)));
    expect(calls.filter(isRefresh)).toHaveLength(1);
  });

  it('ends the session when the refresh is denied', async () => {
    const { service, ended } = setup(() => ({
      status: 401,
      data: { error: 'Session expired, sign in again' },
    }));
    service.session.save(tokens(1));
    const result = await service.get('/units');
    expect(result.error).toBeTruthy();
    expect(service.hasTokens()).toBe(false);
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it.each<[string, Reply]>([
    ['offline', 'offline'],
    ['server error', { status: 503 }],
    ['rate limited', { status: 429 }],
  ])('keeps the session when the refresh fails: %s', async (_n, reply) => {
    const { service, ended } = setup((c) =>
      isRefresh(c) ? reply : { status: 401, data: {} },
    );
    service.session.save(tokens(1));
    await expect(service.get('/units')).rejects.toThrow(/couldn't reach/);
    expect(service.session.refresh).toBe('r1');
    expect(ended).not.toHaveBeenCalled();
  });

  it('takes the tokens of another tab that refreshed first', async () => {
    const { service, ended } = setup((c) => {
      if (isRefresh(c)) {
        service.session.save(tokens(7)); // the other tab wins the race
        return { status: 401, data: {} };
      }
      return c.token === 'a7'
        ? { status: 200, data: { ok: true } }
        : { status: 401, data: {} };
    });
    service.session.save(tokens(1));
    expect(await service.get('/units')).toEqual({ ok: true });
    expect(ended).not.toHaveBeenCalled();
  });

  it('does not bring back a session signed out during a refresh', async () => {
    const { service } = setup(async (c) => {
      if (isRefresh(c)) {
        void service.logout();
        return { status: 200, data: { tokens: tokens(2) } };
      }
      return { status: 401, data: {} };
    });
    service.session.save(tokens(1));
    await service.get('/units');
    expect(service.hasTokens()).toBe(false);
  });
});

describe('signing in and out', () => {
  it('a wrong password is an error, not an ended session', async () => {
    const { service, calls, ended } = setup(() => ({
      status: 401,
      data: { error: 'Invalid email or password' },
    }));
    service.session.save(tokens(1));
    expect(await service.post('/auth/login', {})).toEqual({
      error: 'Invalid email or password',
      status: 401,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.token).toBeUndefined();
    expect(service.hasTokens()).toBe(true);
    expect(ended).not.toHaveBeenCalled();
  });

  it('logout clears this device and ends the session on the server', async () => {
    const { service, calls, ended } = setup(() => ({ status: 204 }));
    service.session.save(tokens(1));
    const done = service.logout();
    expect(service.hasTokens()).toBe(false);
    await done;
    expect(calls[0]!.url).toMatch(/\/auth\/logout$/);
    expect(calls[0]!.body).toEqual({ refreshToken: 'r1' });
    expect(ended).not.toHaveBeenCalled();
  });

  it('signing out in another tab ends it here', () => {
    const { service, ended } = setup(() => ({ status: 200 }));
    service.session.handleStorage({ key: 'refresh_token', newValue: null });
    service.session.handleStorage({ key: 'refresh_token', newValue: 'r9' });
    expect(ended).toHaveBeenCalledTimes(1);
  });
});

describe('errors', () => {
  it('turns an HTML error page into a plain message, never a success', async () => {
    const { service } = setup(() => ({ status: 502, data: '<html></html>' }));
    expect((await service.get('/units')).error).toMatch(/our side/);
  });
});
