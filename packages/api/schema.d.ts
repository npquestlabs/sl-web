// Generated from the backend API docs by `npm run gen:api`. Do not edit.

export interface paths {
    "/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Is the API up?
         * @description **Who:** Public (no token)
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Up */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MessageResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Health probe: database and email
         * @description **Who:** Public (no token)
         *
         *     For the hosting platform and for operators. Needs no token, Origin or x-client. 503 only when the database is unreachable (restart or replace the instance). A failing email login is `degraded` but still 200: a restart would not fix a wrong password. Error details go to the logs, never here.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Up (ok or degraded) */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            status: "ok" | "degraded";
                            /** @constant */
                            database: "up";
                            /** @enum {string} */
                            email: "ok" | "failing" | "unchecked" | "disabled";
                        };
                    };
                };
                /** @description Database unreachable */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @constant */
                            status: "down";
                            /** @constant */
                            database: "down";
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/stage-one": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start sign-up: email a 6-digit code
         * @description **Who:** Public (no token)
         *
         *     `email` must equal `user.email`. The code expires in 10 minutes and allows 5 wrong guesses. A new code can be requested once a minute.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        user: {
                            /** Format: email */
                            email: string;
                            password: string;
                            /** Format: uri */
                            avatarUrl?: string;
                            staff?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            tenant?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            vendor?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                                /** @default N/A */
                                specialty?: string;
                            };
                        };
                    };
                };
            };
            responses: {
                /** @description Same answer whether or not the email has an account (an existing owner is emailed instead of sent a code) */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only, so dev and tests can finish sign-up */
                            otp?: string;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description A code was sent less than a minute ago, or too many requests from this IP */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/stage-two": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish sign-up with the emailed code
         * @description **Who:** Public (no token)
         *
         *     Creates the account and logs in. After 5 wrong codes the code is dead: request a new one.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        otp: string;
                        user: {
                            /** Format: email */
                            email: string;
                            password: string;
                            /** Format: uri */
                            avatarUrl?: string;
                            staff?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            tenant?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            vendor?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                                /** @default N/A */
                                specialty?: string;
                            };
                        };
                    };
                };
            };
            responses: {
                /** @description Account created and logged in */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Invalid input, or the code is wrong, expired or used up */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/resend-verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a new sign-up code
         * @description **Who:** Public (no token)
         *
         *     Replaces the previous code. Once a minute at most.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        user: {
                            /** Format: email */
                            email: string;
                            password: string;
                            /** Format: uri */
                            avatarUrl?: string;
                            staff?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            tenant?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                            };
                            vendor?: {
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                                /** @default N/A */
                                specialty?: string;
                            };
                        };
                    };
                };
            };
            responses: {
                /** @description Code sent */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only, so dev and tests can finish sign-up */
                            otp?: string;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description A code was sent less than a minute ago */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Log in with email and password
         * @description **Who:** Public (no token)
         *
         *     Starts a session: `tokens.access` (15 min) and `tokens.refresh` (rotating, see POST /auth/refresh).
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Logged in */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Wrong email or password */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Email a password-reset link
         * @description **Who:** Public (no token)
         *
         *     The link opens the app for the user's role (configured URL; the request's Origin is ignored) and carries a token that works once, for 15 minutes. The app exchanges it at `POST /auth/verifications/use`, then calls `POST /auth/reset-password` within those 15 minutes, without the old password. Send `x-client` to pick the app if the user has several roles.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                    };
                };
            };
            responses: {
                /** @description Same answer whether or not the email has an account */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only: the token the emailed link carries */
                            emailToken?: string;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verifications/new": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Email a one-click login link
         * @description **Who:** Public (no token)
         *
         *     The link works once, for 15 minutes.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                    };
                };
            };
            responses: {
                /** @description Same answer whether or not the email has an account */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only: the token the emailed link carries */
                            emailToken?: string;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verifications/use": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Log in with an emailed link token
         * @description **Who:** Public (no token)
         *
         *     Used by both the login link and the password-reset link. Only email tokens are accepted, not access tokens. Each link works once.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Logged in */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Token invalid, expired, already used, or of the wrong kind */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set a new password
         * @description **Who:** Any logged-in user
         *
         *     `currentPassword` is required, except within 15 minutes of signing in from a reset link, or if the account has no password yet (Google sign-up). Every other session is signed out, and the owner is emailed.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        password: string;
                        currentPassword?: string;
                    };
                };
            };
            responses: {
                /** @description Password updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MessageResponse"];
                    };
                };
                /** @description Current password missing or wrong, or same as before */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Swap a refresh token for a new token pair
         * @description **Who:** Public (no token)
         *
         *     Call before `access` expires (`expiresIn`). The refresh token is single use: store the new one. Sending a used one again (after a 30-second grace for tabs racing) ends the session, because it means a copy exists elsewhere. The new access token carries the user's current roles and names. Sessions end after 14 days unused, or 30 days in all.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        refreshToken: string;
                    };
                };
            };
            responses: {
                /** @description New tokens */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @description A signed-in session */
                            tokens: {
                                /** @description JWT, valid 15 minutes. Send as `Authorization: Bearer <token>` */
                                access: string;
                                /** @description Exchange at POST /auth/refresh for a new pair before `access` expires. Single use: every refresh returns a new one. Keep it out of URLs and logs. */
                                refresh: string;
                                /** @description Seconds until `access` expires */
                                expiresIn: number;
                            };
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Refresh token unknown, used, expired, or its session ended: sign in again */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign out this device
         * @description **Who:** Public (no token)
         *
         *     Ends the session the refresh token belongs to. Works with an expired access token. Always 204, even for an unknown token. The access token stays valid until it expires (at most 15 minutes): drop it.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        refreshToken: string;
                    };
                };
            };
            responses: {
                /** @description Signed out */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign out every device, this one included
         * @description **Who:** Any logged-in user
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sessions ended */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            ended: number;
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Devices signed in to your account
         * @description **Who:** Any logged-in user
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Active sessions, most recent first */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /** @description How it was signed in: password, email_link, google, invite, signup */
                            method: string;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            createdAt: string;
                            /**
                             * Format: date-time
                             * @description Last refresh
                             */
                            lastUsedAt: string;
                            ip: string | null;
                            userAgent: string | null;
                            /** @description The session making this request */
                            current: boolean;
                        }[];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Sign out one of your devices
         * @description **Who:** Any logged-in user
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Signed out */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description No such session of yours */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Recent security events on your account
         * @description **Who:** Any logged-in user
         *
         *     Sign-ins, failed sign-ins, sign-outs, password changes: newest first, the last 50. For a "was this me?" screen.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Events */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            createdAt: string;
                            /** @description auth.login, auth.login_failed, auth.logout, auth.logout_all, auth.session_revoked, auth.refresh_reuse, auth.password_changed, auth.password_reset_requested, auth.signup */
                            action: string;
                            ip: string | null;
                            userAgent: string | null;
                        }[];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/google": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign in with a Google ID token
         * @description **Who:** Public (no token)
         *
         *     Existing user: logs in (200 with `AuthSuccess`). New user: returns a preview and a `completionToken` for `POST /auth/google/register`.
         */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description Which app is calling; decides the role a new account gets */
                    "x-client": "staff" | "tenant" | "vendor";
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Logged in, or new user preview */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"] | {
                            userPreview: {
                                /** Format: email */
                                email: string;
                                firstName: string;
                                lastName: string;
                                middleName?: string;
                                avatarUrl?: string;
                            };
                            /** @description Send to POST /auth/google/register within 24h */
                            completionToken: string;
                        };
                    };
                };
                /** @description Missing x-client header, or Google returned no email */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Invalid Google token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/google/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish a Google sign-up
         * @description **Who:** Public (no token)
         *
         *     Send the `completionToken` from `POST /auth/google` as `token`. The name, email and avatar Google gave become the account.
         */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description Which app is calling; decides the role a new account gets */
                    "x-client": "staff" | "tenant" | "vendor";
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Account created and logged in */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Missing x-client header, or invalid completion token */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/tenant-invites/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Accept a landlord’s invite and set a password
         * @description **Who:** Public (no token)
         *
         *     The token comes from the invite email link (valid 7 days). If the tenant already has an account with that email, the profile is linked to it.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Account ready and logged in */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Invalid or expired invite token */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The invite was already accepted */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/vendor-invites/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Accept a landlord’s vendor invite and set a password
         * @description **Who:** Public (no token)
         *
         *     The token comes from the invite email link (valid 7 days). If the vendor already has a login with that email, the profile is linked to it.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Account ready and logged in */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSuccess"];
                    };
                };
                /** @description Invalid or expired invite token */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The invite was already accepted */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Too many requests from this IP; retry after the `Retry-After` header */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Who does this token belong to?
         * @description **Who:** Any logged-in user
         *
         *     Reads the token only; no database lookup.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The user in the token */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id?: string;
                            /** Format: email */
                            email?: string;
                            avatarUrl?: string | null;
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My account
         * @description **Who:** Any logged-in user
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Current user */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutput"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update my account and profile
         * @description **Who:** Any logged-in user
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        firstName?: string;
                        lastName?: string;
                        notificationPrefs?: {
                            /** @default true */
                            email?: boolean;
                            /** @default true */
                            sms?: boolean;
                        };
                    };
                };
            };
            responses: {
                /** @description Updated user */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/staff/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My staff profile
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Staff profile */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StaffProfileOutput"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update my staff profile
         * @description **Who:** Staff
         *
         *     Your legal name, business name, address, ID and document colour are printed on your agreements, rent cards and receipts.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        firstName?: string;
                        lastName?: string;
                        middleName?: string;
                        phone?: string;
                        businessName?: string;
                        address?: string;
                        /** @enum {string} */
                        idType?: "VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD";
                        idNumber?: string;
                        brandColor?: string;
                        /** Format: uri */
                        proofOfOwnership?: string;
                        bankName?: string;
                        bankAccount?: string;
                        mobileMoneyNumber?: string;
                    };
                };
            };
            responses: {
                /** @description Updated profile */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StaffProfileOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/staff/me/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My letterhead logo
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The image */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "image/png": string;
                        "image/jpeg": string;
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description No logo uploaded */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        /**
         * Upload my letterhead logo
         * @description **Who:** Staff
         *
         *     Send `multipart/form-data` with the image in a field named `file`. PNG or JPEG, judged by content, at most 2 MB. Replaces any previous logo.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        /**
                         * Format: binary
                         * @description PNG or JPEG, at most 2 MB
                         */
                        file: string;
                    };
                };
            };
            responses: {
                /** @description Stored */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            contentType: string;
                            sizeBytes: number;
                        };
                    };
                };
                /** @description No file attached */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Larger than 2 MB */
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not a PNG or JPEG */
                415: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Remove my letterhead logo
         * @description **Who:** Staff
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Removed (or there was none) */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/staff/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Dashboard numbers
         * @description **Who:** Staff
         *
         *     Counts across every complex I manage, including rent arrears.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Summary */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StaffSummary"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/complexes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Complexes I manage
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of complexes */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["ComplexOutput"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Create a complex
         * @description **Who:** Staff
         *
         *     The creator becomes its SUPERADMIN.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        description?: string;
                        cityName: string;
                        countryCode: string;
                        address?: string;
                        notes?: string;
                        defaultHouseRules?: string[];
                        defaultUtilities?: {
                            item: string;
                            /** @enum {string} */
                            payer: "TENANT" | "LANDLORD";
                        }[];
                        defaultDepositMonths?: number;
                        defaultDepositRefundDays?: number;
                        defaultLateFeeAmount?: number;
                        defaultLateFeeCap?: number;
                        defaultNoticeDays?: number;
                        defaultInspectionNoticeHours?: number;
                    };
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ComplexOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/complexes/{complexId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A complex, with counts, first units and staff
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Complex */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ComplexDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Delete a complex (soft delete)
         * @description **Who:** Staff
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deleted */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ComplexOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /**
         * Update a complex
         * @description **Who:** Staff
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name?: string;
                        description?: string;
                        cityName?: string;
                        countryCode?: string;
                        address?: string;
                        notes?: string;
                        defaultHouseRules?: string[];
                        defaultUtilities?: {
                            item: string;
                            /** @enum {string} */
                            payer: "TENANT" | "LANDLORD";
                        }[];
                        defaultDepositMonths?: number;
                        defaultDepositRefundDays?: number;
                        defaultLateFeeAmount?: number;
                        defaultLateFeeCap?: number;
                        defaultNoticeDays?: number;
                        defaultInspectionNoticeHours?: number;
                    };
                };
            };
            responses: {
                /** @description Updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ComplexOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/complexes/{complexId}/units": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Units of a complex
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of units */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["Unit"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Complex not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a unit to a complex
         * @description **Who:** Staff
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type: "ROOM" | "STUDIO" | "APARTMENT" | "HOUSE";
                        /** @default  */
                        label?: string;
                        description?: string;
                        notes?: string;
                        rentAmount?: number;
                        rentCurrency?: string;
                        rentDuration?: number;
                        bedrooms?: number;
                        bathrooms?: number;
                        features?: string[];
                        maxOccupants?: number;
                    };
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Unit"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Complex not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/complexes/{complexId}/units/{unitId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A unit within a complex
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    complexId: string;
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Unit */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UnitDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/units": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * All units I manage, across complexes or in one
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                    complexId?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of units */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["Unit"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/units/{unitId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A unit, with its active lease and latest maintenance
         * @description **Who:** Staff, Tenant
         *
         *     Staff: units they manage. Tenant: units they actively lease.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Unit */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UnitDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Delete a unit (soft delete)
         * @description **Who:** Staff
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deleted */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Unit"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /**
         * Update a unit
         * @description **Who:** Staff
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type?: "ROOM" | "STUDIO" | "APARTMENT" | "HOUSE";
                        label?: string;
                        description?: string;
                        notes?: string;
                        rentAmount?: number;
                        rentCurrency?: string;
                        rentDuration?: number;
                        bedrooms?: number;
                        bathrooms?: number;
                        features?: string[];
                        maxOccupants?: number;
                    };
                };
            };
            responses: {
                /** @description Updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Unit"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/tenants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My tenants
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of tenants */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["TenantViewOutput"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a tenant to my address book
         * @description **Who:** Staff
         *
         *     If a tenant with this email already exists anywhere, that one is reused (200) so a person has one identity across landlords. A new tenant with an email gets an invite to set a password (201).
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        firstName: string;
                        lastName: string;
                        middleName?: string;
                        /** Format: email */
                        email?: string;
                        phone?: string;
                        address?: string;
                        /** @enum {string} */
                        idType?: "VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD";
                        idNumber?: string;
                    };
                };
            };
            responses: {
                /** @description Existing tenant added to my address book */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AddTenantResult"];
                    };
                };
                /** @description New tenant created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AddTenantResult"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tenants/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update my own details (tenant)
         * @description **Who:** Tenant
         *
         *     Address, phone and ID, as printed on agreements. Only the tenant can change these once their record exists, because every landlord they rent from shares it.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        phone?: string;
                        address?: string;
                        /** @enum {string} */
                        idType?: "VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD";
                        idNumber?: string;
                    };
                };
            };
            responses: {
                /** @description My details, with my ID number in full */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            firstName: string;
                            lastName: string;
                            middleName: string | null;
                            email: string | null;
                            phone: string | null;
                            address: string | null;
                            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                            /** @description Whether the tenant can log in yet */
                            hasAccount: boolean;
                            idNumber: string | null;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/tenants/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A tenant, with my leases for them
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Tenant */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TenantDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not in my address book */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tenants/{id}/invite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Re-send the invite email
         * @description **Who:** Staff
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Invite sent */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only */
                            inviteToken?: string;
                        };
                    };
                };
                /** @description The tenant has no email address */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not in my address book */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The tenant already has an account */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Leases across complexes I manage
         * @description **Who:** Staff
         *
         *     Includes ended leases (terminated, expired, renewed) as history.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Leases, newest first */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseDetail"][];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Create a lease
         * @description **Who:** Staff
         *
         *     The tenant must be in my address book (`POST /tenants`) and the unit in a complex I manage.
         *
         *     - `draft: true` starts a DRAFT to edit (`PATCH /leases/{leaseId}`) and send for signing. Left out, the lease is ACTIVE at once (signed on paper).
         *     - Terms left out are copied from the complex's defaults and the unit (deposit = default months x monthly rent). A copy, not a link: later changes to the defaults don't touch this lease.
         *     - Rent defaults to the unit's rent.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uuid */
                        unitId: string;
                        /** Format: uuid */
                        tenantId: string;
                        /** Format: date-time */
                        startedAt: string;
                        /** Format: date-time */
                        endsAt: string;
                        /** @default false */
                        draft?: boolean;
                        rentAmount?: number;
                        /** @enum {string} */
                        rentFrequency?: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                        /** @default 0 */
                        advanceMonths?: number;
                        noticePeriod?: number;
                        depositAmount?: number;
                        depositRefundDays?: number;
                        lateFeeAmount?: number;
                        lateFeeCap?: number;
                        maxOccupants?: number;
                        utilities?: {
                            item: string;
                            /** @enum {string} */
                            payer: "TENANT" | "LANDLORD";
                        }[];
                        houseRules?: string[];
                        specialTerms?: string;
                        /** @enum {string} */
                        renewal?: "NONE" | "BY_AGREEMENT" | "AUTOMATIC";
                        /** @enum {string} */
                        earlyTermination?: "NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED";
                        inspectionNoticeHours?: number;
                    };
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseOutput"];
                    };
                };
                /** @description Invalid input, or no rent given and the unit has none */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Unit or tenant not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The unit is already leased for an overlapping period */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My leases (tenant home screen)
         * @description **Who:** Tenant
         *
         *     Every lease I hold, across all landlords: current first, then upcoming, then history. Each comes with the unit, the landlord's contact details and what I owe next. Terminated leases are included because they can still have arrears.
         */
        get: {
            parameters: {
                query?: {
                    status?: "DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description My leases */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TenantLease"][];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/arrears": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Leases with overdue rent, worst first
         * @description **Who:** Staff
         *
         *     Active, ended, terminated and renewed leases: a debt stays listed after the lease ends. Rent is overdue 5 days after its due date. Computed from the leases and completed payments on each request.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Leases in arrears */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ArrearsList"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A lease
         * @description **Who:** Staff, Tenant
         *
         *     Staff: leases in complexes they manage. Tenant: their own leases.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Lease */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edit a draft lease
         * @description **Who:** Staff
         *
         *     Only while the lease is a DRAFT. Once a lease is active its terms are what both sides agreed, so they can't be edited in place.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: date-time */
                        startedAt?: string;
                        /** Format: date-time */
                        endsAt?: string;
                        rentAmount?: number;
                        /** @enum {string} */
                        rentFrequency?: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                        advanceMonths?: number;
                        noticePeriod?: number;
                        depositAmount?: number;
                        depositRefundDays?: number;
                        lateFeeAmount?: number;
                        lateFeeCap?: number;
                        maxOccupants?: number;
                        utilities?: {
                            item: string;
                            /** @enum {string} */
                            payer: "TENANT" | "LANDLORD";
                        }[];
                        houseRules?: string[];
                        specialTerms?: string;
                        /** @enum {string} */
                        renewal?: "NONE" | "BY_AGREEMENT" | "AUTOMATIC";
                        /** @enum {string} */
                        earlyTermination?: "NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED";
                        inspectionNoticeHours?: number;
                    };
                };
            };
            responses: {
                /** @description Updated lease */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseOutput"];
                    };
                };
                /** @description Invalid input */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The lease is not a draft */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/leases/{leaseId}/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rent schedule and balance of a lease
         * @description **Who:** Staff, Tenant
         *
         *     Every rent period with what was paid against it (oldest first), and totals. Only COMPLETED rent payments count.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Balance */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseBalance"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/renew": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Renew a lease
         * @description **Who:** Staff
         *
         *     Creates a new lease continuing this one (same unit, tenant, rent and frequency) and marks this one RENEWED.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: date-time */
                        newEndsAt: string;
                        /** @default 0 */
                        advanceMonths?: number;
                        houseRules?: string[];
                    };
                };
            };
            responses: {
                /** @description The new lease */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseOutput"];
                    };
                };
                /** @description Invalid input, the lease is not renewable in its status, or the new end is not after the current end */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/terminate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Terminate a lease early
         * @description **Who:** Staff
         *
         *     No rent is charged for periods starting after termination.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Terminated lease */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseOutput"];
                    };
                };
                /** @description Invalid id, or the lease is already terminated */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreement/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a draft lease for signing
         * @description **Who:** Staff
         *
         *     Freezes the draft's terms into a new agreement version and emails the tenant.
         *
         *     - Any version already out for signing is voided
         *     - Editing the draft afterwards voids this version too: send again
         *     - The tenant needs an account (they sign in the app)
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sent */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /** Format: uuid */
                            leaseId: string;
                            version: number;
                            /**
                             * @description SENT: out for signing. SIGNED: complete. VOID: withdrawn or replaced
                             * @enum {string}
                             */
                            status: "SENT" | "SIGNED" | "VOID";
                            /** @description Who signs next: the tenant first, then the landlord */
                            awaiting: ("LANDLORD" | "TENANT") | null;
                            /** @description Printed on the signed PDF; check at /verify/{code} */
                            verificationCode: string;
                            /** @description Fingerprint of the signed PDF */
                            sha256: string | null;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            sentAt: string;
                            signedAt: string | null;
                            voidedAt: string | null;
                            voidReason: string | null;
                            signatures: {
                                /** @enum {string} */
                                party: "LANDLORD" | "TENANT";
                                typedName: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                signedAt: string;
                                /** @description Masked email the code went to */
                                otpSentTo: string;
                                witnessName: string | null;
                            }[];
                            /** @description Frozen when sent: exactly what is being signed */
                            terms: {
                                /** Format: uuid */
                                leaseId: string;
                                landlord: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                tenant: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                premises: {
                                    unitLabel: string;
                                    unitType: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                                    bedrooms: number | null;
                                    bathrooms: number | null;
                                    features: string[];
                                    complexName: string;
                                    address: string | null;
                                    cityName: string;
                                };
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                startedAt: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                endsAt: string;
                                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                                rentAmount: string;
                                /** @description ISO 4217 code, e.g. GHS */
                                rentCurrency: string;
                                /** @enum {string} */
                                rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                                advanceMonths: number;
                                noticePeriodDays: number;
                                depositAmount: string | null;
                                depositRefundDays: number | null;
                                lateFeeAmount: string | null;
                                lateFeeCap: string | null;
                                maxOccupants: number | null;
                                /** @description Who pays for each utility */
                                utilities: {
                                    item: string;
                                    /** @enum {string} */
                                    payer: "TENANT" | "LANDLORD";
                                }[];
                                houseRules: string[];
                                specialTerms: string | null;
                                renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
                                earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
                                inspectionNoticeHours: number | null;
                            };
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not a draft, the tenant has no account, or another active lease overlaps */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Agreement versions of a lease
         * @description **Who:** Staff, Tenant
         *
         *     Newest first, with who has signed and who signs next.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Versions */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /** Format: uuid */
                            leaseId: string;
                            version: number;
                            /**
                             * @description SENT: out for signing. SIGNED: complete. VOID: withdrawn or replaced
                             * @enum {string}
                             */
                            status: "SENT" | "SIGNED" | "VOID";
                            /** @description Who signs next: the tenant first, then the landlord */
                            awaiting: ("LANDLORD" | "TENANT") | null;
                            /** @description Printed on the signed PDF; check at /verify/{code} */
                            verificationCode: string;
                            /** @description Fingerprint of the signed PDF */
                            sha256: string | null;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            sentAt: string;
                            signedAt: string | null;
                            voidedAt: string | null;
                            voidReason: string | null;
                            signatures: {
                                /** @enum {string} */
                                party: "LANDLORD" | "TENANT";
                                typedName: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                signedAt: string;
                                /** @description Masked email the code went to */
                                otpSentTo: string;
                                witnessName: string | null;
                            }[];
                            /** @description Frozen when sent: exactly what is being signed */
                            terms: {
                                /** Format: uuid */
                                leaseId: string;
                                landlord: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                tenant: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                premises: {
                                    unitLabel: string;
                                    unitType: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                                    bedrooms: number | null;
                                    bathrooms: number | null;
                                    features: string[];
                                    complexName: string;
                                    address: string | null;
                                    cityName: string;
                                };
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                startedAt: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                endsAt: string;
                                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                                rentAmount: string;
                                /** @description ISO 4217 code, e.g. GHS */
                                rentCurrency: string;
                                /** @enum {string} */
                                rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                                advanceMonths: number;
                                noticePeriodDays: number;
                                depositAmount: string | null;
                                depositRefundDays: number | null;
                                lateFeeAmount: string | null;
                                lateFeeCap: string | null;
                                maxOccupants: number | null;
                                /** @description Who pays for each utility */
                                utilities: {
                                    item: string;
                                    /** @enum {string} */
                                    payer: "TENANT" | "LANDLORD";
                                }[];
                                houseRules: string[];
                                specialTerms: string | null;
                                renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
                                earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
                                inspectionNoticeHours: number | null;
                            };
                        }[];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreement/code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Email me a code to sign
         * @description **Who:** Staff, Tenant
         *
         *     For the landlord or tenant named in the agreement. The code signs this agreement version only, works once, and expires in 10 minutes. The tenant signs first.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Code sent */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @description Masked email */
                            sentTo: string;
                            expiresInMinutes: number;
                            /** @description Only outside production, for testing */
                            code?: string;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description You are not a party named in the agreement */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Nothing to sign, already signed, or the tenant has not signed yet */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description A code was sent less than a minute ago */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreement/sign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign the agreement
         * @description **Who:** Staff, Tenant
         *
         *     Type your name as it appears in the agreement (middle name optional), give the emailed code, and confirm.
         *
         *     - When the second party signs, the PDF is rendered once and stored with its SHA-256, and the lease becomes ACTIVE
         *     - Your name, the code, the time, your IP and browser are recorded with the signature
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        code: string;
                        typedName: string;
                        /** @constant */
                        consent: true;
                        address?: string;
                        /** @enum {string} */
                        idType?: "VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD";
                        idNumber?: string;
                        witness?: {
                            name: string;
                            address?: string;
                            phone?: string;
                        };
                    };
                };
            };
            responses: {
                /** @description Signed */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /** Format: uuid */
                            leaseId: string;
                            version: number;
                            /**
                             * @description SENT: out for signing. SIGNED: complete. VOID: withdrawn or replaced
                             * @enum {string}
                             */
                            status: "SENT" | "SIGNED" | "VOID";
                            /** @description Who signs next: the tenant first, then the landlord */
                            awaiting: ("LANDLORD" | "TENANT") | null;
                            /** @description Printed on the signed PDF; check at /verify/{code} */
                            verificationCode: string;
                            /** @description Fingerprint of the signed PDF */
                            sha256: string | null;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            sentAt: string;
                            signedAt: string | null;
                            voidedAt: string | null;
                            voidReason: string | null;
                            signatures: {
                                /** @enum {string} */
                                party: "LANDLORD" | "TENANT";
                                typedName: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                signedAt: string;
                                /** @description Masked email the code went to */
                                otpSentTo: string;
                                witnessName: string | null;
                            }[];
                            /** @description Frozen when sent: exactly what is being signed */
                            terms: {
                                /** Format: uuid */
                                leaseId: string;
                                landlord: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                tenant: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                premises: {
                                    unitLabel: string;
                                    unitType: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                                    bedrooms: number | null;
                                    bathrooms: number | null;
                                    features: string[];
                                    complexName: string;
                                    address: string | null;
                                    cityName: string;
                                };
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                startedAt: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                endsAt: string;
                                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                                rentAmount: string;
                                /** @description ISO 4217 code, e.g. GHS */
                                rentCurrency: string;
                                /** @enum {string} */
                                rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                                advanceMonths: number;
                                noticePeriodDays: number;
                                depositAmount: string | null;
                                depositRefundDays: number | null;
                                lateFeeAmount: string | null;
                                lateFeeCap: string | null;
                                maxOccupants: number | null;
                                /** @description Who pays for each utility */
                                utilities: {
                                    item: string;
                                    /** @enum {string} */
                                    payer: "TENANT" | "LANDLORD";
                                }[];
                                houseRules: string[];
                                specialTerms: string | null;
                                renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
                                earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
                                inspectionNoticeHours: number | null;
                            };
                        };
                    };
                };
                /** @description Invalid or expired code, the name doesn't match, or no address */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description You are not a party named in the agreement */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Withdrawn, already signed, out of order, or another active lease overlaps */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreement/request-changes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ask for changes before signing (tenant)
         * @description **Who:** Tenant
         *
         *     Voids the version that was sent and emails the landlord your message. They edit the draft and send again.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        message: string;
                    };
                };
            };
            responses: {
                /** @description The voided version */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** Format: uuid */
                            id: string;
                            /** Format: uuid */
                            leaseId: string;
                            version: number;
                            /**
                             * @description SENT: out for signing. SIGNED: complete. VOID: withdrawn or replaced
                             * @enum {string}
                             */
                            status: "SENT" | "SIGNED" | "VOID";
                            /** @description Who signs next: the tenant first, then the landlord */
                            awaiting: ("LANDLORD" | "TENANT") | null;
                            /** @description Printed on the signed PDF; check at /verify/{code} */
                            verificationCode: string;
                            /** @description Fingerprint of the signed PDF */
                            sha256: string | null;
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            sentAt: string;
                            signedAt: string | null;
                            voidedAt: string | null;
                            voidReason: string | null;
                            signatures: {
                                /** @enum {string} */
                                party: "LANDLORD" | "TENANT";
                                typedName: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                signedAt: string;
                                /** @description Masked email the code went to */
                                otpSentTo: string;
                                witnessName: string | null;
                            }[];
                            /** @description Frozen when sent: exactly what is being signed */
                            terms: {
                                /** Format: uuid */
                                leaseId: string;
                                landlord: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                tenant: {
                                    firstName: string;
                                    middleName: string | null;
                                    lastName: string;
                                    businessName?: string | null;
                                    address: string | null;
                                    idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
                                    /** @description Masked */
                                    idNumber: string | null;
                                    phone: string | null;
                                    email: string | null;
                                };
                                premises: {
                                    unitLabel: string;
                                    unitType: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                                    bedrooms: number | null;
                                    bathrooms: number | null;
                                    features: string[];
                                    complexName: string;
                                    address: string | null;
                                    cityName: string;
                                };
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                startedAt: string;
                                /**
                                 * Format: date-time
                                 * @description ISO 8601 date-time (UTC)
                                 */
                                endsAt: string;
                                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                                rentAmount: string;
                                /** @description ISO 4217 code, e.g. GHS */
                                rentCurrency: string;
                                /** @enum {string} */
                                rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
                                advanceMonths: number;
                                noticePeriodDays: number;
                                depositAmount: string | null;
                                depositRefundDays: number | null;
                                lateFeeAmount: string | null;
                                lateFeeCap: string | null;
                                maxOccupants: number | null;
                                /** @description Who pays for each utility */
                                utilities: {
                                    item: string;
                                    /** @enum {string} */
                                    payer: "TENANT" | "LANDLORD";
                                }[];
                                houseRules: string[];
                                specialTerms: string | null;
                                renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
                                earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
                                inspectionNoticeHours: number | null;
                            };
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Nothing to sign, or you already signed */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Activate a draft signed on paper
         * @description **Who:** Staff
         *
         *     Upload the signed scan first (documents, kind SIGNED_AGREEMENT). Voids any version out for e-signing.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The active lease */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not a draft, no signed scan uploaded, or another active lease overlaps */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/verify/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Check a signed agreement is genuine
         * @description **Who:** Public (no token)
         *
         *     Public: no login. Compare the PDF's SHA-256 with `sha256`. Rate limited.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Status */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            verificationCode: string;
                            version: number;
                            /** @enum {string} */
                            status: "SENT" | "SIGNED" | "VOID";
                            /**
                             * Format: date-time
                             * @description ISO 8601 date-time (UTC)
                             */
                            sentAt: string;
                            signedAt: string | null;
                            voidedAt: string | null;
                            /** @description A genuine copy's SHA-256 equals this */
                            sha256: string | null;
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description No agreement has this code */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/agreement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Tenancy agreement (PDF)
         * @description **Who:** Staff, Tenant
         *
         *     Generated on request from the lease terms, never stored, so it always matches the lease. Has blank signature lines: print, sign, then upload the signed copy as a SIGNED_AGREEMENT document.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Tenancy agreement (PDF, shown inline) */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/pdf": string;
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/rent-card": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rent card (PDF)
         * @description **Who:** Staff, Tenant
         *
         *     Every completed rent payment on the lease, with totals and the date rent is paid up to. Generated on request.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Rent card (PDF, shown inline) */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/pdf": string;
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Files attached to a lease
         * @description **Who:** Staff, Tenant
         *
         *     Newest first. Removed documents are not listed.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Documents */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseDocument"][];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Attach a file to a lease
         * @description **Who:** Staff, Tenant
         *
         *     Send `multipart/form-data` with the file in a field named `file`.
         *
         *     - PDF, JPEG or PNG only, judged by the file's content, not its name
         *     - At most 10 MB, and 50 documents per lease
         *     - Stored privately: only this lease's landlord and tenant can download it
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        /**
                         * Format: binary
                         * @description PDF, JPEG or PNG, at most 10 MB
                         */
                        file: string;
                        /** @enum {string} */
                        kind: "SIGNED_AGREEMENT" | "ID_DOCUMENT" | "INVENTORY" | "OTHER";
                        /** @description Optional label */
                        title?: string;
                    };
                };
            };
            responses: {
                /** @description Attached */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LeaseDocument"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Lease not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The lease already has the maximum number of documents */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The file is larger than 10 MB */
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not a PDF, JPEG or PNG */
                415: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description File storage failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description File storage is not configured on this server */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/documents/{documentId}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download an attached file
         * @description **Who:** Staff, Tenant
         *
         *     Always sent as a download (Content-Disposition: attachment), never displayed on this domain, because uploaded files can carry scripts.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The file */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/pdf": string;
                        "image/jpeg": string;
                        "image/png": string;
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, removed, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description File storage failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/leases/{leaseId}/documents/{documentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a document from a lease
         * @description **Who:** Staff, Tenant
         *
         *     The landlord can remove any document; a tenant only ones they uploaded. The file is kept on record (it may be evidence) but no longer listed or downloadable.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    leaseId: string;
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Removed */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Only the uploader or the landlord can remove this */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start an online payment (Paystack)
         * @description **Who:** Tenant
         *
         *     Flow:
         *     1. Show the tenant `breakdown` (rent + processing fee = total).
         *     2. Redirect them to `authorizationUrl`.
         *     3. When Paystack sends them back, call `GET /payments/verify/{reference}`.
         *
         *     Money goes straight to the landlord's payout account; the platform never holds it. The tenant pays the processing fee.
         *
         *     A checkout still unpaid after a day is marked FAILED with failureReason EXPIRED. On a lease that is over (expired, ended early or renewed) the tenant can pay rent they still owe, up to that amount.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uuid */
                        leaseId: string;
                        amount: number;
                        /**
                         * @default RENT
                         * @enum {string}
                         */
                        type?: "RENT" | "UTILITY" | "MAINTENANCE" | "DEPOSIT";
                    };
                };
            };
            responses: {
                /** @description Checkout started */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Checkout"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Lease not found, not mine, or still a draft */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The landlord hasn't set up online payments yet; or the lease has ended and the payment isn't rent, or is more than what is owed */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Paystack is unreachable or failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Online payments are not configured on this server */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/verify/{reference}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Check an online payment with Paystack
         * @description **Who:** Staff, Tenant
         *
         *     Call after the tenant returns from Paystack. Safe to repeat. The webhook usually updates the payment first; this is the fallback.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    reference: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Payment, with its current status */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Payment"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Paystack is unreachable or failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Online payments are not configured on this server */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/webhooks/paystack": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Paystack webhook (called by Paystack, not by apps)
         * @description **Who:** Public (no token)
         *
         *     Trusted only when the `x-paystack-signature` header (HMAC-SHA512 of the raw body) matches. Idempotent: Paystack retries are harmless.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Received */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @constant */
                            received: true;
                        };
                    };
                };
                /** @description Bad or missing signature */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Payments I can see
         * @description **Who:** Staff, Tenant
         *
         *     Staff: payments on leases they manage. Tenant: their own.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                    status?: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED" | "CANCELED";
                    type?: "RENT" | "UTILITY" | "MAINTENANCE" | "DEPOSIT";
                    leaseId?: string;
                    unitId?: string;
                    complexId?: string;
                    from?: string;
                    to?: string;
                    mine?: "true";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of payments */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["Payment"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Record an offline payment (cash, transfer, MoMo)
         * @description **Who:** Staff
         *
         *     Send a `transactionRef` to make retries safe: the same ref returns the original payment (200) instead of a duplicate.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uuid */
                        leaseId: string;
                        amount: number;
                        /**
                         * @default RENT
                         * @enum {string}
                         */
                        type?: "RENT" | "UTILITY" | "MAINTENANCE" | "DEPOSIT";
                        /** @enum {string} */
                        method: "MOBILE_MONEY" | "BANK_TRANSFER" | "CARD" | "CASH";
                        /** Format: date-time */
                        paidAt?: string;
                        /** Format: date-time */
                        dueDate?: string;
                        transactionRef?: string;
                        feeAmount?: number;
                    };
                };
            };
            responses: {
                /** @description Already recorded with this transactionRef */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Payment"];
                    };
                };
                /** @description Recorded */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Payment"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Lease not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description This transactionRef is already used on another lease */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A payment
         * @description **Who:** Staff, Tenant
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Payment */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Payment"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Take back a payment recorded by mistake
         * @description **Who:** Staff
         *
         *     It stays on record as CANCELED with the reason, and no longer counts towards rent. The tenant is told, with the reason. Its `transactionRef` is freed, so the payment can be recorded again correctly.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        reason: string;
                    };
                };
            };
            responses: {
                /** @description Cancelled */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Payment"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Paid online, or not a received payment (already cancelled, pending or failed) */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{id}/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Receipt for a payment (PDF)
         * @description **Who:** Staff, Tenant
         *
         *     Only for completed payments. Shows the amount credited and, for online payments, the processing fee and total paid.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Receipt (PDF, shown inline) */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/pdf": string;
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The payment is not completed (pending or failed): no receipt */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payouts/banks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Banks or mobile money providers to pick from
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    type?: "bank" | "mobile_money";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Providers */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Bank"][];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Paystack is unreachable or failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Online payments are not configured on this server */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payouts/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Where my rent is paid out
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Payout account */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PayoutAccount"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description No payout account set up yet */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        /**
         * Set or change where my rent is paid out
         * @description **Who:** Staff
         *
         *     Paystack checks the account and returns its holder name. Until this is set, tenants can only pay offline.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type: "BANK" | "MOBILE_MONEY";
                        bankCode: string;
                        accountNumber: string;
                    };
                };
            };
            responses: {
                /** @description Updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PayoutAccount"];
                    };
                };
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PayoutAccount"];
                    };
                };
                /** @description Invalid input, unknown provider, or Paystack rejected the account */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Paystack is unreachable or failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Online payments are not configured on this server */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Requests across complexes I manage
         * @description **Who:** Staff
         *
         *     `filter` matches the description, unit, complex or vendor. `show=open`: waiting, planned or being fixed.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                    show?: "open" | "closed" | "completed" | "canceled";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of requests */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["MaintenanceListItem"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/units/{unitId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Requests for a unit
         * @description **Who:** Staff, Tenant
         *
         *     Staff see every request. A tenant sees only the ones they reported, as in `GET /maintenance/mine`.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path: {
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of requests */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["MaintenanceRequest"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Unit not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Report a problem in a unit
         * @description **Who:** Staff, Tenant
         *
         *     Staff: units they manage. Tenant: units they actively lease.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    unitId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        description: string;
                        /** Format: date-time */
                        scheduledFor?: string;
                    };
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Unit not found, or no access */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/complexes/{complexId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Requests for a complex
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path: {
                    complexId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of requests */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["MaintenanceRequest"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Complex not found, or not one I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Problems I reported (tenant)
         * @description **Who:** Tenant
         *
         *     Newest first, also from homes I have left. No prices, and no contact details of the vendor.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                    show?: "open" | "closed" | "completed" | "canceled";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of my reports */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["MyReport"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/mine/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A problem I reported (tenant)
         * @description **Who:** Tenant
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description My report */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MyReport"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or somebody else reported it */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/assigned": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My jobs (vendor)
         * @description **Who:** Vendor
         *
         *     Requests assigned to me, newest first, with the address and the complex's managers to call. No tenant details. `show=open`: not finished; `show=closed`: done or cancelled.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                    show?: "open" | "closed" | "completed" | "canceled";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of jobs */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["VendorJob"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/assigned/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * One of my jobs (vendor)
         * @description **Who:** Vendor
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Job */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VendorJob"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not (or no longer) given to me */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A request, with who reported it
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Request */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not in a complex I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        /**
         * Update a request (description, status, schedule)
         * @description **Who:** Staff
         *
         *     Only requests in complexes I manage. The person who reported it is told when it is planned, done or cancelled (the vendor too, when cancelled). To give it to a vendor use `POST /maintenance/{id}/assign`.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        description?: string;
                        /** @enum {string} */
                        status?: "PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED";
                        /** Format: date-time */
                        scheduledFor?: string;
                        /** Format: date-time */
                        completedAt?: string;
                        cost?: number;
                        /** @enum {string} */
                        paymentStatus?: "PENDING" | "PAID" | "OVERDUE" | "CANCELED";
                    };
                };
            };
            responses: {
                /** @description Updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not in a complex I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Already completed or cancelled: its status and date are final */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/assign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Assign a vendor from my list
         * @description **Who:** Staff
         *
         *     The vendor is emailed. Reassigning starts over: the previous vendor's response, date and estimate are cleared. Assigning the same vendor again changes nothing.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uuid */
                        vendorId: string;
                    };
                };
            };
            responses: {
                /** @description Assigned */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Request not found or not in a complex I manage; or the vendor is not in my list */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The request is already completed or cancelled */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        /**
         * Take the request back from its vendor
         * @description **Who:** Staff
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Unassigned */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not in a complex I manage */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The request is already completed or cancelled */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/photos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A request's photos, oldest first
         * @description **Who:** Staff, Tenant, Vendor
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Photos */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenancePhoto"][];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not involved in this request */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a photo to a request
         * @description **Who:** Staff, Tenant, Vendor
         *
         *     Send `multipart/form-data` with the photo in a field named `file`.
         *
         *     - JPEG, PNG or WebP, at most 10 MB and 50 megapixels
         *     - Re-encoded before it is stored: location and other metadata are removed, and it is resized to at most 1600 px
         *     - At most 6 photos per request
         *     - The reporter, the landlords managing the complex and the assigned vendor can add and see them
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        /**
                         * Format: binary
                         * @description JPEG, PNG or WebP, at most 10 MB
                         */
                        file: string;
                    };
                };
            };
            responses: {
                /** @description Added */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenancePhoto"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not involved in this request */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description The request was cancelled, or already has 6 photos */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Larger than 10 MB, or more than 50 megapixels */
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not a JPEG, PNG or WebP photo, or damaged */
                415: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description File storage failed; safe to retry */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/photos/{photoId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The photo itself (JPEG)
         * @description **Who:** Staff, Tenant, Vendor
         *
         *     Shown inline. `size=thumb` gives a 400 px preview for lists. Send the access token like any other call, and display the bytes (e.g. as a blob URL).
         */
        get: {
            parameters: {
                query?: {
                    size?: "full" | "thumb";
                };
                header?: never;
                path: {
                    id: string;
                    photoId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The photo */
                200: {
                    headers: {
                        /** @description inline (view) or attachment (download), with the file name */
                        "Content-Disposition"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "image/jpeg": string;
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not involved in this request */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Remove a photo
         * @description **Who:** Staff, Tenant, Vendor
         *
         *     Whoever took it, or a landlord managing the complex. The image is erased, not just hidden.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    photoId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Removed */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Only whoever took it, or the landlord, can remove it */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not involved in this request */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/vendor-response": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Vendor schedules a job, with an estimate
         * @description **Who:** Vendor
         *
         *     For a new (PENDING) or already scheduled job: sending it again reschedules. The person who reported it is told the day, and the landlord the day and the price.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        vendorResponse: string;
                        /** Format: date-time */
                        scheduledFor: string;
                        cost: number;
                    };
                };
            };
            responses: {
                /** @description Scheduled */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not assigned to me */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description In progress, done or cancelled: can no longer be scheduled */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Vendor marks a job done
         * @description **Who:** Vendor
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * Format: date-time
                         * @default 2026-12-18T15:59:20.116Z
                         */
                        completedAt?: string;
                        cost: number;
                        /** Format: uri */
                        receiptUrl?: string;
                    };
                };
            };
            responses: {
                /** @description Completed */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MaintenanceRequest"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or not assigned to me */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not scheduled yet, or already done or cancelled */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My notifications, newest first
         * @description **Who:** Any logged-in user
         *
         *     Rent reminders, overdue notices, leases ending, payments received and maintenance updates. The same messages are emailed; `meta.unread` is for the badge.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    unread?: "true" | "false";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description My notifications */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["NotificationList"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mark one as read
         * @description **Who:** Any logged-in user
         *
         *     Marking it again changes nothing and returns the same notification.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The notification */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["NotificationOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not found, or someone else's */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mark all as read
         * @description **Who:** Any logged-in user
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description How many were marked */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            marked: number;
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/vendors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My vendors
         * @description **Who:** Staff
         *
         *     `filter` matches name, specialty, email or phone.
         */
        get: {
            parameters: {
                query?: {
                    limit?: string;
                    page?: string;
                    filter?: string;
                    order?: {
                        [key: string]: "asc" | "desc";
                    };
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page of vendors */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data: components["schemas"]["VendorViewOutput"][];
                            meta: components["schemas"]["PageMeta"];
                        };
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a vendor to my list
         * @description **Who:** Staff
         *
         *     One vendor per email address, shared by every landlord who uses them: if the email is known, that vendor is added to my list as they are (their details are theirs to change). A new vendor with an email gets an invite to set a password.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        firstName: string;
                        lastName: string;
                        middleName?: string;
                        /** Format: email */
                        email?: string;
                        phone?: string;
                        specialty?: string;
                    };
                };
            };
            responses: {
                /** @description Existing vendor added */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AddVendorResult"];
                    };
                };
                /** @description New vendor created and added */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AddVendorResult"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/vendors/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update my vendor profile
         * @description **Who:** Vendor
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        firstName?: string;
                        lastName?: string;
                        phone?: string;
                        specialty?: string;
                    };
                };
            };
            responses: {
                /** @description Updated */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VendorViewOutput"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/vendors/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A vendor, with the work they did in my complexes
         * @description **Who:** Staff
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Vendor */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VendorDetail"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not in my list */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Remove a vendor from my list
         * @description **Who:** Staff
         *
         *     Their record and past work stay.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Removed */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MessageResponse"];
                    };
                };
                /** @description Invalid input; `error` says what is wrong */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not in my list */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description They still have unfinished jobs in my complexes */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/vendors/{id}/invite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send the invite email again
         * @description **Who:** Staff
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sent */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            message: string;
                            /** @description Outside production only */
                            inviteToken?: string;
                        };
                    };
                };
                /** @description They have no email address */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Logged in, but this role can't use this route */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description Not in my list */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
                /** @description They already have an account */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ErrorResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description A login. Exactly one of staff / tenant / vendor is set */
        User: {
            /** Format: uuid */
            id: string;
            /** Format: email */
            email: string;
            avatarUrl: string | null;
            staff: components["schemas"]["StaffProfile"] | null;
            tenant: components["schemas"]["TenantProfile"] | null;
            vendor: components["schemas"]["VendorProfile"] | null;
        };
        StaffProfile: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            businessName: string | null;
            address: string | null;
            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
            /** @description In full: this is your own profile */
            idNumber: string | null;
            /** @description Accent colour for your documents, #RRGGBB */
            brandColor: string | null;
            /** @description Fetch it from GET /staff/me/logo */
            hasLogo: boolean;
            createdAt: string | null;
            updatedAt: string | null;
        };
        TenantProfile: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            email: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        VendorProfile: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            email: string | null;
            specialty: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        Complex: {
            /** Format: uuid */
            id: string;
            name: string;
            countryCode: string;
            cityName: string;
            address: string | null;
            description: string | null;
            notes: string | null;
            defaultHouseRules: string[];
            defaultUtilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            defaultDepositMonths: number | null;
            defaultDepositRefundDays: number | null;
            defaultLateFeeAmount: string | null;
            defaultLateFeeCap: string | null;
            defaultNoticeDays: number | null;
            defaultInspectionNoticeHours: number | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        Lease: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            tenantId: string;
            /** Format: uuid */
            staffId: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            startedAt: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            endsAt: string;
            /** @description Money as a decimal string, never a float, e.g. "1500.00" */
            rentAmount: string;
            /** @description ISO 4217 code, e.g. GHS */
            rentCurrency: string;
            /** @enum {string} */
            rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
            /** @description Months of rent paid up front at signing */
            advanceMonths: number;
            documentUrl: string | null;
            /** @description DRAFT: being prepared, editable, invisible to the tenant */
            status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
            /** @description Days of notice the tenant gives to leave */
            noticePeriod: number | null;
            depositAmount: string | null;
            depositRefundDays: number | null;
            lateFeeAmount: string | null;
            lateFeeCap: string | null;
            maxOccupants: number | null;
            utilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            houseRules: string[];
            specialTerms: string | null;
            renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
            earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
            inspectionNoticeHours: number | null;
            rentControlRegisteredAt: string | null;
            rentControlRef: string | null;
            /** @description Set when this lease renews another */
            parentLeaseId: string | null;
            /** @description Set when ended early; terminated leases are kept, not deleted */
            terminatedAt: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        RentSummary: {
            /** @description ISO 4217 code, e.g. GHS */
            currency: string;
            /** @description Charged so far − paid. Negative means credit */
            balance: string;
            /** @description Unpaid rent on periods already due */
            dueNow: string;
            /** @description Unpaid rent past the grace period */
            overdue: string;
            /** @description Rent is fully paid up to here */
            paidThrough: string | null;
            /** @description First period not fully paid; null when all paid */
            nextPayment: {
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                dueDate: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                amount: string;
            } | null;
        };
        TenantView: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            address: string | null;
            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
            /** @description Masked, e.g. GHA-1234•••••-0. Only the tenant sees it in full */
            idNumber: string | null;
            /** @description Whether the tenant can log in yet */
            hasAccount: boolean;
        };
        Notification: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "RENT_DUE_SOON" | "RENT_OVERDUE" | "LEASE_ENDING" | "PAYMENT_RECEIVED" | "PAYMENT_CANCELED" | "MAINTENANCE_REQUESTED" | "MAINTENANCE_ASSIGNED" | "MAINTENANCE_SCHEDULED" | "MAINTENANCE_COMPLETED" | "MAINTENANCE_CANCELED";
            title: string;
            /** @description Plain text, paragraphs separated by a blank line. Show it as text, never as HTML. */
            body: string;
            /** @description Where to go in the tenant app, if anywhere */
            link: string | null;
            readAt: string | null;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
        };
        VendorView: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            specialty: string | null;
            /** @description Whether the vendor can log in yet */
            hasAccount: boolean;
        };
        /** @description Every error response has this shape */
        ErrorResponse: {
            error: string;
        };
        MessageResponse: {
            message: string;
        };
        PageMeta: {
            page: number;
            limit: number;
            /** @description Total rows across all pages */
            total: number;
        };
        AuthSuccess: {
            user: components["schemas"]["UserOutput"];
            /** @description A signed-in session */
            tokens: {
                /** @description JWT, valid 15 minutes. Send as `Authorization: Bearer <token>` */
                access: string;
                /** @description Exchange at POST /auth/refresh for a new pair before `access` expires. Single use: every refresh returns a new one. Keep it out of URLs and logs. */
                refresh: string;
                /** @description Seconds until `access` expires */
                expiresIn: number;
            };
        };
        ComplexDetail: {
            /** Format: uuid */
            id: string;
            name: string;
            countryCode: string;
            cityName: string;
            address: string | null;
            description: string | null;
            defaultHouseRules: string[];
            defaultUtilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            defaultDepositMonths: number | null;
            defaultDepositRefundDays: number | null;
            defaultLateFeeAmount: string | null;
            defaultLateFeeCap: string | null;
            defaultNoticeDays: number | null;
            defaultInspectionNoticeHours: number | null;
            createdAt: string | null;
            updatedAt: string | null;
            notes: string | null;
            _count: {
                units: number;
                /** @description Staff assigned */
                assignments: number;
            };
            /** @description First 3 units; page through the rest */
            units: {
                /** Format: uuid */
                id: string;
                label: string;
                type: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                rentAmount: string | null;
                rentCurrency: string | null;
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                };
                /** @description Status of the unit's latest lease; null if never leased */
                leaseStatus: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
                _count: {
                    maintenanceRequests: number;
                };
            }[];
            assignments: {
                /** @enum {string} */
                role: "SUPERADMIN" | "ADMIN" | "REGULAR";
                staff: {
                    /** Format: uuid */
                    id: string;
                    firstName: string;
                    lastName: string;
                    user: {
                        avatarUrl: string | null;
                    };
                };
            }[];
        };
        Unit: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            complexId: string;
            label: string;
            type: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
            description: string | null;
            notes: string | null;
            rentAmount: string | null;
            rentCurrency: string | null;
            rentDuration: number | null;
            bedrooms: number | null;
            bathrooms: number | null;
            features: string[];
            maxOccupants: number | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        UnitDetail: {
            /** Format: uuid */
            id: string;
            label: string;
            type: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
            description: string | null;
            notes: string | null;
            rentAmount: string | null;
            rentCurrency: string | null;
            rentDuration: number | null;
            bedrooms: number | null;
            bathrooms: number | null;
            features: string[];
            maxOccupants: number | null;
            createdAt: string | null;
            updatedAt: string | null;
            rentUnit: string | null;
            complex: {
                /** Format: uuid */
                id: string;
                name: string;
                address: string | null;
            };
            activeLease: {
                /** Format: uuid */
                id: string;
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                startedAt: string;
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                endsAt: string;
                status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
                tenant: {
                    /** Format: uuid */
                    id: string;
                    firstName: string;
                    lastName: string;
                    email: string | null;
                    phone: string | null;
                    user: {
                        avatarUrl: string | null;
                    } | null;
                };
            } | null;
            /** @description Latest 3 */
            maintenanceRequests: {
                /** Format: uuid */
                id: string;
                description: string;
                status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
                createdAt: string | null;
            }[];
        };
        LeaseDetail: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            tenantId: string;
            /** Format: uuid */
            staffId: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            startedAt: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            endsAt: string;
            /** @description Money as a decimal string, never a float, e.g. "1500.00" */
            rentAmount: string;
            /** @description ISO 4217 code, e.g. GHS */
            rentCurrency: string;
            /** @enum {string} */
            rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
            /** @description Months of rent paid up front at signing */
            advanceMonths: number;
            documentUrl: string | null;
            /** @description DRAFT: being prepared, editable, invisible to the tenant */
            status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
            /** @description Days of notice the tenant gives to leave */
            noticePeriod: number | null;
            depositAmount: string | null;
            depositRefundDays: number | null;
            lateFeeAmount: string | null;
            lateFeeCap: string | null;
            maxOccupants: number | null;
            utilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            houseRules: string[];
            specialTerms: string | null;
            renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
            earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
            inspectionNoticeHours: number | null;
            rentControlRegisteredAt: string | null;
            rentControlRef: string | null;
            /** @description Set when this lease renews another */
            parentLeaseId: string | null;
            /** @description Set when ended early; terminated leases are kept, not deleted */
            terminatedAt: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            unit: {
                /** Format: uuid */
                id: string;
                /** Format: uuid */
                complexId: string;
                label: string;
                type: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                description: string | null;
                notes: string | null;
                rentAmount: string | null;
                rentCurrency: string | null;
                rentDuration: number | null;
                bedrooms: number | null;
                bathrooms: number | null;
                features: string[];
                maxOccupants: number | null;
                createdAt: string | null;
                updatedAt: string | null;
                complex: components["schemas"]["ComplexOutput"];
            };
            tenant: components["schemas"]["TenantProfileOutput"];
        };
        /** @description Derived on every request from the lease terms and completed payments; never stored */
        LeaseBalance: {
            /** Format: uuid */
            leaseId: string;
            status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
            /** @description ISO 4217 code, e.g. GHS */
            currency: string;
            /** @description Rent per period */
            rentAmount: string;
            /** @enum {string} */
            rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
            /** @description Days after the due date before rent counts as overdue */
            graceDays: number;
            /** @description Rent for every period already due */
            chargedToDate: string;
            /** @description Completed rent payments */
            paid: string;
            /** @description chargedToDate − paid. Negative means credit */
            balance: string;
            /** @description Unpaid rent on periods already due */
            dueNow: string;
            /** @description Unpaid rent past the grace period */
            overdue: string;
            /** @description Paid beyond the whole lease */
            creditBeyondLease: string;
            /** @description Rent is fully paid up to here */
            paidThrough: string | null;
            /** @description First period not fully paid; null when all paid */
            nextPayment: {
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                dueDate: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                amount: string;
            } | null;
            periods: {
                index: number;
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                dueDate: string;
                /**
                 * Format: date-time
                 * @description Exclusive
                 */
                periodEnd: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                amount: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                paid: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                outstanding: string;
                /** @enum {string} */
                status: "PAID" | "UPCOMING" | "DUE" | "OVERDUE";
            }[];
        };
        TenantLease: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            tenantId: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            startedAt: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            endsAt: string;
            /** @description Money as a decimal string, never a float, e.g. "1500.00" */
            rentAmount: string;
            /** @description ISO 4217 code, e.g. GHS */
            rentCurrency: string;
            /** @enum {string} */
            rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
            /** @description Months of rent paid up front at signing */
            advanceMonths: number;
            documentUrl: string | null;
            /** @description DRAFT: being prepared, editable, invisible to the tenant */
            status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
            /** @description Days of notice the tenant gives to leave */
            noticePeriod: number | null;
            depositAmount: string | null;
            depositRefundDays: number | null;
            lateFeeAmount: string | null;
            lateFeeCap: string | null;
            maxOccupants: number | null;
            utilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            houseRules: string[];
            specialTerms: string | null;
            renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
            earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
            inspectionNoticeHours: number | null;
            rentControlRegisteredAt: string | null;
            rentControlRef: string | null;
            /** @description Set when this lease renews another */
            parentLeaseId: string | null;
            /** @description Set when ended early; terminated leases are kept, not deleted */
            terminatedAt: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            unit: {
                /** Format: uuid */
                id: string;
                label: string;
                type: ("ROOM" | "STUDIO" | "APARTMENT" | "HOUSE") | null;
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                    address: string | null;
                    cityName: string;
                };
            };
            /** @description Who manages this lease: contact details only */
            landlord: {
                firstName: string;
                lastName: string;
                phone: string | null;
                /** Format: email */
                email: string;
            };
            /** @description Headline figures; per-period detail is at GET /leases/{leaseId}/balance */
            rent: components["schemas"]["RentSummaryOutput"];
            /** @description Whether the landlord can be paid online. If not, the tenant pays them directly */
            canPayOnline: boolean;
        };
        /** @description A file attached to a lease. Download it from .../file */
        LeaseDocument: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            leaseId: string;
            /** @enum {string} */
            kind: "SIGNED_AGREEMENT" | "ID_DOCUMENT" | "INVENTORY" | "OTHER";
            title: string | null;
            fileName: string;
            /** @enum {string} */
            contentType: "application/pdf" | "image/jpeg" | "image/png";
            sizeBytes: number;
            /** @description Fingerprint of the exact bytes: proves the file is unchanged */
            sha256: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
            uploadedBy: {
                /** Format: uuid */
                id: string;
                name: string | null;
                role: ("Staff" | "Tenant") | null;
            };
        };
        ArrearsList: {
            data: {
                /** Format: uuid */
                leaseId: string;
                /** @description Old leases are listed too, while rent is owed on them */
                leaseStatus: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
                tenant: {
                    /** Format: uuid */
                    id: string;
                    firstName: string;
                    lastName: string;
                    phone: string | null;
                };
                unit: {
                    /** Format: uuid */
                    id: string;
                    label: string;
                };
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                };
                /** @description ISO 4217 code, e.g. GHS */
                currency: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                overdue: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                dueNow: string;
                /**
                 * Format: date-time
                 * @description Due date of the oldest overdue period
                 */
                overdueSince: string;
                overduePeriods: number;
            }[];
            total: {
                leases: number;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                overdue: string;
            };
        };
        TenantDetail: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            address: string | null;
            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
            /** @description Masked, e.g. GHA-1234•••••-0. Only the tenant sees it in full */
            idNumber: string | null;
            /** @description Whether the tenant can log in yet */
            hasAccount: boolean;
            /** @description Only this landlord's leases */
            leases: components["schemas"]["LeaseOutput"][];
        };
        AddTenantResult: {
            tenant: components["schemas"]["TenantViewOutput"];
            /** @description false: a tenant with this email already existed and was reused */
            created: boolean;
            /** @description An invite email was sent */
            invited: boolean;
            /** @description Outside production only */
            inviteToken?: string;
        };
        Payment: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            leaseId: string;
            /** @description Credited to the lease (excludes the tenant's fee) */
            amount: string;
            /** @description ISO 4217 code, e.g. GHS */
            currency: string;
            /** @enum {string} */
            type: "RENT" | "UTILITY" | "MAINTENANCE" | "DEPOSIT";
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            dueDate: string;
            paidAt: string | null;
            method: ("MOBILE_MONEY" | "BANK_TRANSFER" | "CARD" | "CASH") | null;
            paymentStatus: ("PENDING" | "COMPLETED" | "FAILED" | "REFUNDED" | "CANCELED") | null;
            /** @description Why it FAILED. EXPIRED: still unpaid a day after checkout. Only an EXPIRED payment can still become COMPLETED, if Paystack reports the money arrived late. */
            failureReason: ("CHECKOUT_FAILED" | "DECLINED" | "AMOUNT_MISMATCH" | "EXPIRED") | null;
            canceledAt: string | null;
            /** @description Why the landlord took it back, if CANCELED */
            cancelReason: string | null;
            transactionRef: string | null;
            feeAmount: string | null;
            /** @description Processing fee the tenant paid on top */
            tenantFee: string | null;
            receiptUrl: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            lease: {
                /** Format: uuid */
                id: string;
                status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
                unit: {
                    /** Format: uuid */
                    id: string;
                    label: string;
                    /** Format: uuid */
                    complexId: string;
                    complex: {
                        name: string;
                    };
                };
                tenant: {
                    /** Format: uuid */
                    id: string;
                    firstName: string;
                    lastName: string;
                };
            };
        };
        Checkout: {
            /** Format: uuid */
            paymentId: string;
            /** @description Use with GET /payments/verify/{reference} */
            reference: string;
            /**
             * Format: uri
             * @description Send the tenant here to pay on Paystack
             */
            authorizationUrl: string;
            /** @description Show this to the tenant before redirecting */
            breakdown: {
                /** @description ISO 4217 code, e.g. GHS */
                currency: string;
                /** @description Credited to the lease */
                amount: string;
                /** @description Processing fee, paid by the tenant */
                fee: string;
                /** @description What the tenant is charged */
                total: string;
            };
        };
        PayoutAccount: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            type: "BANK" | "MOBILE_MONEY";
            bankCode: string;
            bankName: string;
            /** @description Only the last 4 digits are ever stored */
            accountNumberLast4: string;
            accountName: string | null;
            /** @description ISO 4217 code, e.g. GHS */
            currency: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            updatedAt: string;
        };
        Bank: {
            name: string;
            /** @description Send as bankCode when setting a payout account */
            code: string;
            type: string;
        };
        StaffSummary: {
            totalComplexes: number;
            totalUnits: number;
            activeTenants: number;
            unitsWithExpiredLeases: number;
            pendingMaintenanceRequests: number;
            leasesInArrears: number;
            /** @description Money as a decimal string, never a float, e.g. "1500.00" */
            totalArrears: string;
        };
        MaintenanceRequest: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            creatorId: string;
            description: string;
            /** @description Legacy link from before uploads; new photos are in `photos` */
            photoUrl: string | null;
            /** @description Oldest first. Fetch each from GET /maintenance/{id}/photos/{photoId} */
            photos?: {
                /** Format: uuid */
                id: string;
                width: number;
                height: number;
            }[];
            status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
            vendorId: string | null;
            vendorResponse: string | null;
            scheduledFor: string | null;
            completedAt: string | null;
            cost: string | null;
            costCurrency: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        MaintenanceListItem: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            creatorId: string;
            description: string;
            /** @description Legacy link from before uploads; new photos are in `photos` */
            photoUrl: string | null;
            /** @description Oldest first. Fetch each from GET /maintenance/{id}/photos/{photoId} */
            photos?: {
                /** Format: uuid */
                id: string;
                width: number;
                height: number;
            }[];
            status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
            vendorId: string | null;
            vendorResponse: string | null;
            scheduledFor: string | null;
            completedAt: string | null;
            cost: string | null;
            costCurrency: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            unit: {
                /** Format: uuid */
                id: string;
                label: string;
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                };
            };
            vendor: {
                /** Format: uuid */
                id: string;
                firstName: string;
                lastName: string;
                phone: string | null;
            } | null;
        };
        MaintenanceDetail: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            creatorId: string;
            description: string;
            /** @description Legacy link from before uploads; new photos are in `photos` */
            photoUrl: string | null;
            photos: {
                /** Format: uuid */
                id: string;
                width: number;
                height: number;
            }[];
            status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
            vendorId: string | null;
            vendorResponse: string | null;
            scheduledFor: string | null;
            completedAt: string | null;
            cost: string | null;
            costCurrency: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            unit: {
                /** Format: uuid */
                id: string;
                label: string;
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                };
            };
            vendor: components["schemas"]["VendorViewOutput"] | null;
            reporter: {
                firstName: string;
                lastName: string;
                phone: string | null;
                /** @enum {string} */
                role: "Staff" | "Tenant" | "Vendor";
            } | null;
        };
        MyReport: {
            /** Format: uuid */
            id: string;
            description: string;
            status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
            scheduledFor: string | null;
            completedAt: string | null;
            createdAt: string | null;
            updatedAt: string | null;
            unit: {
                /** Format: uuid */
                id: string;
                label: string;
                complex: {
                    /** Format: uuid */
                    id: string;
                    name: string;
                };
            };
            /** @description Who will come to fix it */
            vendor: {
                firstName: string;
                lastName: string;
                specialty: string | null;
            } | null;
            photos: {
                /** Format: uuid */
                id: string;
                width: number;
                height: number;
                /** @description Whether I added it, so I can remove it */
                mine: boolean;
            }[];
        };
        NotificationList: {
            data: components["schemas"]["NotificationOutput"][];
            meta: {
                page: number;
                limit: number;
                /** @description Total rows across all pages */
                total: number;
                /** @description Unread notifications in total, for the badge */
                unread: number;
            };
        };
        VendorDetail: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            specialty: string | null;
            /** @description Whether the vendor can log in yet */
            hasAccount: boolean;
            /** @description Their work in my complexes only, newest first (up to 50) */
            jobs: {
                /** Format: uuid */
                id: string;
                description: string;
                status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
                scheduledFor: string | null;
                completedAt: string | null;
                cost: string | null;
                costCurrency: string | null;
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                createdAt: string;
                unit: {
                    /** Format: uuid */
                    id: string;
                    label: string;
                    complex: {
                        /** Format: uuid */
                        id: string;
                        name: string;
                    };
                };
            }[];
        };
        AddVendorResult: {
            vendor: components["schemas"]["VendorViewOutput"];
            /** @description false: a vendor with this email already existed and was added to my list */
            created: boolean;
            /** @description An invite email was sent */
            invited: boolean;
            /** @description Outside production only */
            inviteToken?: string;
        };
        VendorJob: {
            /** Format: uuid */
            id: string;
            description: string;
            photos: {
                /** Format: uuid */
                id: string;
                width: number;
                height: number;
                /** @description Whether I added it, so I can remove it */
                mine: boolean;
            }[];
            status: ("PENDING" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") | null;
            vendorResponse: string | null;
            scheduledFor: string | null;
            completedAt: string | null;
            cost: string | null;
            costCurrency: string | null;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
            unit: {
                label: string;
            };
            complex: {
                name: string;
                address: string | null;
                cityName: string;
            };
            /** @description The complex's managers, to arrange access */
            contacts: {
                /** @enum {string} */
                role: "SUPERADMIN" | "ADMIN" | "REGULAR";
                firstName: string;
                lastName: string;
                phone: string | null;
            }[];
        };
        MaintenancePhoto: {
            /** Format: uuid */
            id: string;
            width: number;
            height: number;
            sizeBytes: number;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
            uploadedBy: {
                /** Format: uuid */
                id: string;
                name: string | null;
                role: ("Staff" | "Tenant" | "Vendor") | null;
            };
        };
        /** @description A login. Exactly one of staff / tenant / vendor is set */
        UserOutput: {
            /** Format: uuid */
            id: string;
            /** Format: email */
            email: string;
            avatarUrl: string | null;
            staff: components["schemas"]["StaffProfileOutput"] | null;
            tenant: components["schemas"]["TenantProfileOutput"] | null;
            vendor: components["schemas"]["VendorProfileOutput"] | null;
        };
        StaffProfileOutput: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            businessName: string | null;
            address: string | null;
            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
            /** @description In full: this is your own profile */
            idNumber: string | null;
            /** @description Accent colour for your documents, #RRGGBB */
            brandColor: string | null;
            /** @description Fetch it from GET /staff/me/logo */
            hasLogo: boolean;
            createdAt: string | null;
            updatedAt: string | null;
        };
        TenantProfileOutput: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            email: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        VendorProfileOutput: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            phone: string | null;
            email: string | null;
            specialty: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        ComplexOutput: {
            /** Format: uuid */
            id: string;
            name: string;
            countryCode: string;
            cityName: string;
            address: string | null;
            description: string | null;
            notes: string | null;
            defaultHouseRules: string[];
            defaultUtilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            defaultDepositMonths: number | null;
            defaultDepositRefundDays: number | null;
            defaultLateFeeAmount: string | null;
            defaultLateFeeCap: string | null;
            defaultNoticeDays: number | null;
            defaultInspectionNoticeHours: number | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        LeaseOutput: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            unitId: string;
            /** Format: uuid */
            tenantId: string;
            /** Format: uuid */
            staffId: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            startedAt: string;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            endsAt: string;
            /** @description Money as a decimal string, never a float, e.g. "1500.00" */
            rentAmount: string;
            /** @description ISO 4217 code, e.g. GHS */
            rentCurrency: string;
            /** @enum {string} */
            rentFrequency: "MONTHLY" | "QUARTERLY" | "BIANNUAL" | "YEARLY";
            /** @description Months of rent paid up front at signing */
            advanceMonths: number;
            documentUrl: string | null;
            /** @description DRAFT: being prepared, editable, invisible to the tenant */
            status: ("DRAFT" | "ACTIVE" | "PENDING" | "TERMINATED" | "EXPIRED" | "RENEWED") | null;
            /** @description Days of notice the tenant gives to leave */
            noticePeriod: number | null;
            depositAmount: string | null;
            depositRefundDays: number | null;
            lateFeeAmount: string | null;
            lateFeeCap: string | null;
            maxOccupants: number | null;
            utilities: {
                item: string;
                /** @enum {string} */
                payer: "TENANT" | "LANDLORD";
            }[] | null;
            houseRules: string[];
            specialTerms: string | null;
            renewal: ("NONE" | "BY_AGREEMENT" | "AUTOMATIC") | null;
            earlyTermination: ("NOT_ALLOWED" | "ADVANCE_REFUNDED_AFTER_NOTICE" | "ADVANCE_FORFEITED") | null;
            inspectionNoticeHours: number | null;
            rentControlRegisteredAt: string | null;
            rentControlRef: string | null;
            /** @description Set when this lease renews another */
            parentLeaseId: string | null;
            /** @description Set when ended early; terminated leases are kept, not deleted */
            terminatedAt: string | null;
            createdAt: string | null;
            updatedAt: string | null;
        };
        RentSummaryOutput: {
            /** @description ISO 4217 code, e.g. GHS */
            currency: string;
            /** @description Charged so far − paid. Negative means credit */
            balance: string;
            /** @description Unpaid rent on periods already due */
            dueNow: string;
            /** @description Unpaid rent past the grace period */
            overdue: string;
            /** @description Rent is fully paid up to here */
            paidThrough: string | null;
            /** @description First period not fully paid; null when all paid */
            nextPayment: {
                /**
                 * Format: date-time
                 * @description ISO 8601 date-time (UTC)
                 */
                dueDate: string;
                /** @description Money as a decimal string, never a float, e.g. "1500.00" */
                amount: string;
            } | null;
        };
        TenantViewOutput: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            address: string | null;
            idType: ("VOTER_ID" | "PASSPORT" | "DRIVER_LICENSE" | "GH_CARD") | null;
            /** @description Masked, e.g. GHA-1234•••••-0. Only the tenant sees it in full */
            idNumber: string | null;
            /** @description Whether the tenant can log in yet */
            hasAccount: boolean;
        };
        NotificationOutput: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "RENT_DUE_SOON" | "RENT_OVERDUE" | "LEASE_ENDING" | "PAYMENT_RECEIVED" | "PAYMENT_CANCELED" | "MAINTENANCE_REQUESTED" | "MAINTENANCE_ASSIGNED" | "MAINTENANCE_SCHEDULED" | "MAINTENANCE_COMPLETED" | "MAINTENANCE_CANCELED";
            title: string;
            /** @description Plain text, paragraphs separated by a blank line. Show it as text, never as HTML. */
            body: string;
            /** @description Where to go in the tenant app, if anywhere */
            link: string | null;
            readAt: string | null;
            /**
             * Format: date-time
             * @description ISO 8601 date-time (UTC)
             */
            createdAt: string;
        };
        VendorViewOutput: {
            /** Format: uuid */
            id: string;
            firstName: string;
            lastName: string;
            middleName: string | null;
            email: string | null;
            phone: string | null;
            specialty: string | null;
            /** @description Whether the vendor can log in yet */
            hasAccount: boolean;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
