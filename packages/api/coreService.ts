import axios, {
  type AxiosAdapter,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { RefreshDenied, Session, type Lock, type Tokens } from './session';

export type CoreResponse<T extends object> = T & {
  /** What went wrong, in words for the person. Not there if all went well */
  error?: string;
};

/** For the rare page that must tell one failure from another, like 404 */
export type CoreFailure = { error: string; status: number };

const env = import.meta.env ?? {};

const BASE_URL =
  env.VITE_CORE_SERVICE_API_URL || 'http://localhost:5000/api/v1';

/** Which app this is: staff, tenant or vendor. Set in each app's vite.config.ts */
const CONSOLE_NAME = env.VITE_CONSOLE_NAME || 'not-set';

/**
 * Routes that prove who you are rather than need it. They go out without a
 * token, and a 401 from them means "wrong password", not "session over".
 */
const SIGN_IN_ROUTES = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/verifications',
  '/auth/google',
  '/auth/tenant-invites',
  '/auth/vendor-invites',
];

const isSignInRoute = (url = '') =>
  SIGN_IN_ROUTES.some((route) => url === route || url.startsWith(`${route}/`));

const OFFLINE =
  "We couldn't reach Smart Landlord. Check your internet connection and try again.";
const SERVER_TROUBLE =
  'Something went wrong on our side. Please try again in a moment.';

/** The server's own message, or a plain one when it sent something else */
function messageFrom(status: number, data: unknown): string {
  const error = (data as { error?: unknown } | null)?.error;
  if (typeof error === 'string' && error) return error;
  if (status === 429)
    return 'Too many tries. Please wait a few minutes and try again.';
  return SERVER_TROUBLE;
}

type RetriableConfig = InternalAxiosRequestConfig & {
  sentToken?: string | null;
  retried?: boolean;
};

const acrossTabs: Lock | undefined =
  typeof navigator !== 'undefined' && navigator.locks
    ? async (run) => await navigator.locks.request('session-refresh', run)
    : undefined;

export class CoreService {
  private api: AxiosInstance;
  readonly session: Session;

  /** `adapter` replaces the network in tests */
  constructor({ adapter }: { adapter?: AxiosAdapter } = {}) {
    const config = {
      baseURL: BASE_URL,
      timeout: 20000,
      headers: { 'Content-Type': 'application/json', 'x-client': CONSOLE_NAME },
      ...(adapter && { adapter }),
    };
    this.api = axios.create(config);

    // Without the interceptors below, so a refresh can't set off another one
    const plain = axios.create(config);
    this.session = new Session({
      storage: () => localStorage,
      lock: acrossTabs,
      keys: {
        access: env.VITE_ACCESS_TOKEN_KEY || 'access_token',
        refresh: env.VITE_REFRESH_TOKEN_KEY || 'refresh_token',
      },
      exchange: async (refreshToken) => {
        try {
          const { data } = await plain.post<{ tokens: Tokens }>(
            '/auth/refresh',
            { refreshToken },
          );
          return data.tokens;
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            throw new RefreshDenied();
          }
          throw error;
        }
      },
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => this.session.handleStorage(e));
    }
    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.api.interceptors.request.use(async (config: RetriableConfig) => {
      if (isSignInRoute(config.url)) return config;
      config.sentToken = await this.session.freshAccess();
      if (config.sentToken) {
        config.headers.Authorization = `Bearer ${config.sentToken}`;
      } else {
        delete config.headers.Authorization;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => {
        // Every way of signing in answers with tokens
        if (response.data?.tokens) this.session.save(response.data.tokens);
        return response;
      },
      async (error) => {
        if (!axios.isAxiosError(error) || !error.response) {
          throw new Error(OFFLINE, { cause: error });
        }
        const { response } = error;
        const config = error.config as RetriableConfig | undefined;

        if (
          response.status === 401 &&
          config &&
          !config.retried &&
          !isSignInRoute(config.url)
        ) {
          let renewed: boolean;
          try {
            renewed = await this.session.renew(config.sentToken ?? null);
          } catch (cause) {
            throw new Error(OFFLINE, { cause });
          }
          if (renewed) {
            config.retried = true;
            return this.api.request(config);
          }
        }

        // Callers check `error` on the result; make sure it is always there
        response.data = {
          error: messageFrom(response.status, response.data),
          status: response.status,
        } satisfies CoreFailure;
        return response;
      },
    );
  }

  /** Runs when the session ends without the user asking. Returns an unsubscribe */
  onSessionEnd(listener: () => void) {
    return this.session.onEnd(listener);
  }

  hasTokens(): boolean {
    return this.session.exists;
  }

  /**
   * Signs out here at once, then tells the server so the refresh token dies
   * too. Offline, the server part is skipped and the session expires by itself.
   */
  async logout() {
    const refreshToken = this.session.refresh;
    this.session.clear();
    if (!refreshToken) return;
    await axios
      .post(
        `${BASE_URL}/auth/logout`,
        { refreshToken },
        {
          headers: { 'x-client': CONSOLE_NAME },
          adapter: this.api.defaults.adapter,
          timeout: 20000,
        },
      )
      .catch(() => undefined);
  }

  private async send<T extends object>(
    config: AxiosRequestConfig,
  ): Promise<CoreResponse<T>> {
    const response = await this.api.request<CoreResponse<T>>(config);
    return response.data;
  }

  get<T extends object>(url: string, config?: AxiosRequestConfig) {
    return this.send<T>({ ...config, method: 'get', url });
  }

  post<T extends object, B = unknown>(
    url: string,
    data?: B,
    config?: AxiosRequestConfig,
  ) {
    return this.send<T>({ ...config, method: 'post', url, data });
  }

  patch<T extends object, B = unknown>(
    url: string,
    data?: B,
    config?: AxiosRequestConfig,
  ) {
    return this.send<T>({ ...config, method: 'patch', url, data });
  }

  put<T extends object, B = unknown>(
    url: string,
    data?: B,
    config?: AxiosRequestConfig,
  ) {
    return this.send<T>({ ...config, method: 'put', url, data });
  }

  delete<T extends object>(url: string, config?: AxiosRequestConfig) {
    return this.send<T>({ ...config, method: 'delete', url });
  }
}

export const coreService = new CoreService();
