# Plishe Authentication Implementation Plan

## Overview
Full-stack implementation: **Authentication** → **Apple Music** → **Spotify**

---

## Phase 1: Supabase Authentication

### Progress Status

| Step | Task | Status |
|------|------|--------|
| 1.1 | Install backend dependencies (@supabase/supabase-js) | ✅ Done |
| 1.2 | Add UnauthorizedError and ForbiddenError to errors.ts | ✅ Done |
| 1.3 | Create Supabase admin client (lib/supabase.ts) | ✅ Done |
| 1.4 | Complete auth middleware (middleware/auth.ts) | ⏳ Pending |
| 1.5 | Create auth module - schema | ⏳ Pending |
| 1.6 | Create auth module - service | ⏳ Pending |
| 1.7 | Create auth module - controller | ⏳ Pending |
| 1.8 | Create auth module - routes | ⏳ Pending |
| 1.9 | Register auth routes in routes/v1/index.ts | ⏳ Pending |
| 1.10 | Update playlist service - remove mock user | ⏳ Pending |
| 1.11 | Update playlist controller - use req.user | ⏳ Pending |
| 1.12 | Update playlist routes - add auth middleware | ⏳ Pending |
| 1.13 | Update track service/controller/routes for auth | ⏳ Pending |
| 1.14 | Create frontend auth store (store/auth.ts) | ✅ Instructions provided |
| 1.15 | Update API client with token support | ✅ Instructions provided |
| 1.16 | Create auth hook (hooks/useAuth.ts) | ✅ Instructions provided |
| 1.17 | Update hooks index | ✅ Instructions provided |
| 1.18 | Create AuthProvider component | ✅ Instructions provided |
| 1.19 | Create ProtectedRoute component | ✅ Instructions provided |
| 1.20 | Create auth layout (app/(auth)/layout.tsx) | ✅ Instructions provided |
| 1.21 | Create login page | ✅ Instructions provided |
| 1.22 | Create signup page | ⏳ Pending |
| 1.23 | Update root layout with AuthProvider | ⏳ Pending |

---

## Detailed Implementation Instructions

### Backend Tasks

#### 1.4 Complete Auth Middleware

**File:** `backend/api/src/middleware/auth.ts`

**Current state:** Only has 4 lines (imports)

**Complete file:**

```typescript
import type { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../lib/supabase.js';
import { UnauthorizedError } from '../lib/errors.js';

// Extend Express Request type
declare global {
	namespace Express {
		interface Request {
			user?: {
				id: string;
				email: string;
			};
		}
	}
}

/**
 * Extracts Bearer token from Authorization header
 */
function extractToken(req: Request): string | null {
	const authHeader = req.headers.authorization;
	if (!authHeader?.startsWith('Bearer ')) {
		return null;
	}
	return authHeader.slice(7);
}

/**
 * Middleware that REQUIRES authentication.
 * Returns 401 if no valid token.
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
	try {
		const token = extractToken(req);

		if (!token) {
			throw new UnauthorizedError('No token provided');
		}

		const {
			data: { user },
			error,
		} = await supabaseAdmin.auth.getUser(token);

		if (error || !user) {
			throw new UnauthorizedError('Invalid or expired token');
		}

		req.user = {
			id: user.id,
			email: user.email!,
		};

		next();
	} catch (error) {
		next(error);
	}
}

/**
 * Middleware that OPTIONALLY extracts user if token present.
 * Does not fail if no token - just leaves req.user undefined.
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
	try {
		const token = extractToken(req);

		if (token) {
			const {
				data: { user },
			} = await supabaseAdmin.auth.getUser(token);

			if (user) {
				req.user = {
					id: user.id,
					email: user.email!,
				};
			}
		}

		next();
	} catch {
		next();
	}
}
```

---

#### 1.5 Create Auth Schema

**File:** `backend/api/src/modules/auth/auth.schema.ts` (CREATE)

```typescript
import { z } from 'zod';

export const registerSchema = z.object({
	email: z.string().email('Invalid email address'),
	password: z.string().min(8, 'Password must be at least 8 characters'),
	username: z
		.string()
		.min(3, 'Username must be at least 3 characters')
		.max(50, 'Username must be at most 50 characters')
		.regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
	displayName: z.string().max(100).optional(),
});

export const loginSchema = z.object({
	email: z.string().email('Invalid email address'),
	password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
	refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
```

---

#### 1.6 Create Auth Service

**File:** `backend/api/src/modules/auth/auth.service.ts` (CREATE)

```typescript
import { supabaseAdmin } from '../../lib/supabase';
import { prisma } from '../../lib/prisma';
import { ConflictError, UnauthorizedError } from '../../lib/errors';
import type { RegisterInput, LoginInput, RefreshTokenInput } from './auth.schema';

export const authService = {
	async register(data: RegisterInput) {
		const existingUser = await prisma.user.findUnique({
			where: { username: data.username },
		});

		if (existingUser) {
			throw new ConflictError('Username already taken');
		}

		const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
			email: data.email,
			password: data.password,
			email_confirm: true,
		});

		if (authError) {
			if (authError.message.includes('already registered')) {
				throw new ConflictError('Email already registered');
			}
			throw new Error(authError.message);
		}

		const user = await prisma.user.create({
			data: {
				id: authData.user.id,
				email: data.email,
				username: data.username,
				displayName: data.displayName || data.username,
			},
			select: {
				id: true,
				email: true,
				username: true,
				displayName: true,
				profileImage: true,
				createdAt: true,
			},
		});

		return user;
	},

	async login(data: LoginInput) {
		const { data: authData, error } = await supabaseAdmin.auth.signInWithPassword({
			email: data.email,
			password: data.password,
		});

		if (error) {
			throw new UnauthorizedError('Invalid email or password');
		}

		const user = await prisma.user.findUnique({
			where: { id: authData.user.id },
			select: {
				id: true,
				email: true,
				username: true,
				displayName: true,
				profileImage: true,
			},
		});

		return {
			user,
			session: {
				accessToken: authData.session.access_token,
				refreshToken: authData.session.refresh_token,
				expiresAt: authData.session.expires_at,
			},
		};
	},

	async refreshToken(data: RefreshTokenInput) {
		const { data: authData, error } = await supabaseAdmin.auth.refreshSession({
			refresh_token: data.refreshToken,
		});

		if (error || !authData.session) {
			throw new UnauthorizedError('Invalid refresh token');
		}

		return {
			accessToken: authData.session.access_token,
			refreshToken: authData.session.refresh_token,
			expiresAt: authData.session.expires_at,
		};
	},

	async getMe(userId: string) {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: {
				id: true,
				email: true,
				username: true,
				displayName: true,
				bio: true,
				profileImage: true,
				createdAt: true,
			},
		});

		return user;
	},
};
```

---

#### 1.7 Create Auth Controller

**File:** `backend/api/src/modules/auth/auth.controller.ts` (CREATE)

```typescript
import type { Request, Response } from 'express';
import { authService } from './auth.service';
import { sendSuccess, sendCreated } from '../../utils/response';
import type { RegisterInput, LoginInput, RefreshTokenInput } from './auth.schema';

type RegisterRequest = Request<object, object, RegisterInput>;
type LoginRequest = Request<object, object, LoginInput>;
type RefreshRequest = Request<object, object, RefreshTokenInput>;

export const authController = {
	async register(req: RegisterRequest, res: Response) {
		const user = await authService.register(req.body);
		sendCreated(res, user);
	},

	async login(req: LoginRequest, res: Response) {
		const result = await authService.login(req.body);
		sendSuccess(res, result);
	},

	async refreshToken(req: RefreshRequest, res: Response) {
		const tokens = await authService.refreshToken(req.body);
		sendSuccess(res, tokens);
	},

	async getMe(req: Request, res: Response) {
		const user = await authService.getMe(req.user!.id);
		sendSuccess(res, user);
	},

	async logout(_req: Request, res: Response) {
		sendSuccess(res, { message: 'Logged out successfully' });
	},
};
```

---

#### 1.8 Create Auth Routes

**File:** `backend/api/src/modules/auth/auth.routes.ts` (CREATE)

```typescript
import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../middleware/async-handler';
import { requireAuth } from '../../middleware/auth';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.schema';

const router = Router();

router.post(
	'/register',
	validate({ body: registerSchema }),
	asyncHandler(authController.register)
);

router.post(
	'/login',
	validate({ body: loginSchema }),
	asyncHandler(authController.login)
);

router.post(
	'/refresh',
	validate({ body: refreshTokenSchema }),
	asyncHandler(authController.refreshToken)
);

router.get(
	'/me',
	requireAuth,
	asyncHandler(authController.getMe)
);

router.post(
	'/logout',
	requireAuth,
	asyncHandler(authController.logout)
);

export default router;
```

---

#### 1.9 Register Auth Routes

**File:** `backend/api/src/routes/v1/index.ts`

**Add import and route:**

```typescript
import { Router } from 'express';
import authRoutes from '../../modules/auth/auth.routes';  // ADD
import playlistRoutes from '../../modules/playlists/playlist.routes';
import trackRoutes from '../../modules/tracks/track.routes';
import playlistTracksRoutes from '../../modules/tracks/playlist-tracks.routes';

const router = Router();

router.use('/auth', authRoutes);  // ADD
router.use('/playlists', playlistRoutes);
router.use('/playlists/:playlistId/tracks', playlistTracksRoutes);
router.use('/tracks', trackRoutes);

export default router;
```

---

#### 1.10 Update Playlist Service

**File:** `backend/api/src/modules/playlists/playlist.service.ts`

**Changes:**
1. Remove line 7: `const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';`
2. Update create method:

```typescript
// FROM:
async create(data: CreatePlaylistInput) {
	return prisma.playlist.create({
		data: {
			...data,
			userId: MOCK_USER_ID,
		},
	});
}

// TO:
async create(userId: string, data: CreatePlaylistInput) {
	return prisma.playlist.create({
		data: {
			...data,
			userId,
		},
	});
}
```

---

#### 1.11 Update Playlist Controller

**File:** `backend/api/src/modules/playlists/playlist.controller.ts`

**Change create method:**

```typescript
// FROM:
async create(req: CreateRequest, res: Response) {
	const data = req.body as CreatePlaylistInput;
	const playlist = await playlistService.create(data);
	sendCreated(res, playlist);
}

// TO:
async create(req: CreateRequest, res: Response) {
	const data = req.body as CreatePlaylistInput;
	const playlist = await playlistService.create(req.user!.id, data);
	sendCreated(res, playlist);
}
```

---

#### 1.12 Update Playlist Routes

**File:** `backend/api/src/modules/playlists/playlist.routes.ts`

**Add import:**
```typescript
import { requireAuth, optionalAuth } from '../../middleware/auth';
```

**Update routes:**
```typescript
router.get('/', optionalAuth, validate({ query: listPlaylistsSchema }), asyncHandler(playlistController.list));
router.post('/', requireAuth, validate({ body: createPlaylistSchema }), asyncHandler(playlistController.create));
router.patch('/:id', requireAuth, validate({ params: playlistIdSchema, body: updatePlaylistSchema }), asyncHandler(playlistController.update));
router.delete('/:id', requireAuth, validate({ params: playlistIdSchema }), asyncHandler(playlistController.delete));
```

---

#### 1.13 Update Track Module

**File:** `backend/api/src/modules/tracks/track.service.ts`

1. Remove: `const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';`
2. Update `addToPlaylist` method signature to accept `userId`:

```typescript
async addToPlaylist(playlistId: string, userId: string, data: AddTrackToPlaylistInput) {
	// ... existing code ...
	const playlistTrack = await prisma.playlistTrack.create({
		data: {
			playlistId,
			trackId: data.trackId,
			position,
			addedById: userId,  // Changed from MOCK_USER_ID
		},
		include: { track: true },
	});
	// ...
}
```

**File:** `backend/api/src/modules/tracks/track.controller.ts`

Update `addToPlaylist`:
```typescript
async addToPlaylist(req: AddToPlaylistRequest, res: Response) {
	const { playlistId } = req.params;
	const data = req.body as AddTrackToPlaylistInput;
	const playlistTrack = await trackService.addToPlaylist(playlistId, req.user!.id, data);
	sendCreated(res, playlistTrack);
}
```

**File:** `backend/api/src/modules/tracks/track.routes.ts`

Add import and auth middleware:
```typescript
import { requireAuth } from '../../middleware/auth';

router.post('/', requireAuth, validate({ body: createTrackSchema }), asyncHandler(trackController.create));
router.patch('/:id', requireAuth, validate({ params: trackIdSchema, body: updateTrackSchema }), asyncHandler(trackController.update));
router.delete('/:id', requireAuth, validate({ params: trackIdSchema }), asyncHandler(trackController.delete));
```

**File:** `backend/api/src/modules/tracks/playlist-tracks.routes.ts`

Add import and auth middleware:
```typescript
import { requireAuth } from '../../middleware/auth';

router.post('/', requireAuth, validate({ params: playlistIdSchema, body: addTrackToPlaylistSchema }), asyncHandler(trackController.addToPlaylist));
router.delete('/:trackId', requireAuth, validate({ params: removeTrackFromPlaylistSchema }), asyncHandler(trackController.removeFromPlaylist));
router.patch('/reorder', requireAuth, validate({ params: playlistIdSchema, body: reorderTracksSchema }), asyncHandler(trackController.reorderInPlaylist));
```

---

### Frontend Tasks

#### 1.14 Create Auth Store

**File:** `frontend/web/store/auth.ts` (CREATE directory and file)

```typescript
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { apiClient } from '@/lib/api/client';
import type { Session } from '@supabase/supabase-js';

interface AuthUser {
	id: string;
	email: string;
	username: string;
	displayName: string | null;
	profileImage: string | null;
}

interface AuthState {
	user: AuthUser | null;
	session: Session | null;
	isLoading: boolean;
	isAuthenticated: boolean;
}

interface AuthActions {
	initialize: () => Promise<void>;
	signIn: (email: string, password: string) => Promise<void>;
	signUp: (email: string, password: string, username: string) => Promise<void>;
	signOut: () => Promise<void>;
	setSession: (session: Session | null) => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set, get) => ({
	user: null,
	session: null,
	isLoading: true,
	isAuthenticated: false,

	initialize: async () => {
		try {
			const { data: { session } } = await supabase.auth.getSession();

			if (session) {
				apiClient.setAuthToken(session.access_token);
				const response = await apiClient.get<{ success: boolean; data: AuthUser }>('/auth/me');

				if (response.success) {
					set({
						user: response.data,
						session,
						isAuthenticated: true,
					});
				}
			}
		} catch (error) {
			console.error('Auth initialization failed:', error);
		} finally {
			set({ isLoading: false });
		}
	},

	signIn: async (email: string, password: string) => {
		const { data, error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) throw error;

		if (data.session) {
			apiClient.setAuthToken(data.session.access_token);
			const response = await apiClient.get<{ success: boolean; data: AuthUser }>('/auth/me');

			if (response.success) {
				set({
					user: response.data,
					session: data.session,
					isAuthenticated: true,
				});
			}
		}
	},

	signUp: async (email: string, password: string, username: string) => {
		await apiClient.post('/auth/register', { email, password, username });
		await get().signIn(email, password);
	},

	signOut: async () => {
		await supabase.auth.signOut();
		apiClient.setAuthToken(null);
		set({ user: null, session: null, isAuthenticated: false });
	},

	setSession: (session: Session | null) => {
		if (session) {
			apiClient.setAuthToken(session.access_token);
		} else {
			apiClient.setAuthToken(null);
		}
		set({ session });
	},
}));
```

---

#### 1.15 Update API Client

**File:** `frontend/web/lib/api/client.ts`

**Add after `private baseUrl: string;`:**
```typescript
private authToken: string | null = null;
```

**Add after constructor:**
```typescript
setAuthToken(token: string | null) {
	this.authToken = token;
}

private getHeaders(additionalHeaders?: Record<string, string>): Record<string, string> {
	const headers: Record<string, string> = {
		'Content-Type': 'application/json',
	};

	if (this.authToken) {
		headers['Authorization'] = `Bearer ${this.authToken}`;
	}

	if (additionalHeaders) {
		Object.assign(headers, additionalHeaders);
	}

	return headers;
}
```

**Update all fetch calls to use `this.getHeaders(options?.headers)`**

---

#### 1.16 Create Auth Hook

**File:** `frontend/web/hooks/useAuth.ts` (CREATE)

```typescript
import { useAuthStore } from '@/store/auth';

export function useAuth() {
	const { user, isLoading, isAuthenticated, signIn, signUp, signOut } = useAuthStore();
	return { user, isLoading, isAuthenticated, signIn, signUp, signOut };
}
```

---

#### 1.17 Update Hooks Index

**File:** `frontend/web/hooks/index.ts`

```typescript
export { useFeed } from './useFeed';
export { useAuth } from './useAuth';
```

---

#### 1.18 Create AuthProvider

**File:** `frontend/web/components/auth/AuthProvider.tsx` (CREATE directory and file)

```typescript
'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { supabase } from '@/lib/supabase';

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const initialize = useAuthStore((state) => state.initialize);
	const setSession = useAuthStore((state) => state.setSession);

	useEffect(() => {
		initialize();

		const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === 'SIGNED_OUT') {
				setSession(null);
			} else if (session) {
				setSession(session);
			}
		});

		return () => {
			subscription.unsubscribe();
		};
	}, [initialize, setSession]);

	return <>{children}</>;
}
```

---

#### 1.19 Create ProtectedRoute

**File:** `frontend/web/components/auth/ProtectedRoute.tsx` (CREATE)

```typescript
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
	children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
	const { isAuthenticated, isLoading } = useAuth();
	const router = useRouter();

	useEffect(() => {
		if (!isLoading && !isAuthenticated) {
			router.push('/login');
		}
	}, [isLoading, isAuthenticated, router]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
			</div>
		);
	}

	if (!isAuthenticated) {
		return null;
	}

	return <>{children}</>;
}
```

---

#### 1.20 Create Auth Layout

**File:** `frontend/web/app/(auth)/layout.tsx` (CREATE directory and file)

```typescript
export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="min-h-screen flex items-center justify-center bg-bg px-4">
			<div className="w-full max-w-md">{children}</div>
		</div>
	);
}
```

---

#### 1.21 Create Login Page

**File:** `frontend/web/app/(auth)/login/page.tsx` (CREATE directory and file)

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const { signIn } = useAuth();
	const router = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setIsLoading(true);

		try {
			await signIn(email, password);
			router.push('/');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Login failed');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="text-center">
				<h1 className="text-2xl font-bold text-text-primary">Welcome back</h1>
				<p className="text-text-muted mt-2">Sign in to your account</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				{error && (
					<div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-lg">
						{error}
					</div>
				)}

				<Input
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="you@example.com"
					required
				/>

				<Input
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="Enter your password"
					required
				/>

				<Button type="submit" variant="primary" fullWidth loading={isLoading}>
					Sign in
				</Button>
			</form>

			<p className="text-center text-text-muted">
				Don&apos;t have an account?{' '}
				<Link href="/signup" className="text-primary-500 hover:underline">
					Sign up
				</Link>
			</p>
		</div>
	);
}
```

---

#### 1.22 Create Signup Page

**File:** `frontend/web/app/(auth)/signup/page.tsx` (CREATE directory and file)

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export default function SignupPage() {
	const [email, setEmail] = useState('');
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const { signUp } = useAuth();
	const router = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setIsLoading(true);

		try {
			await signUp(email, password, username);
			router.push('/');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Registration failed');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="text-center">
				<h1 className="text-2xl font-bold text-text-primary">Create account</h1>
				<p className="text-text-muted mt-2">Join Plishe today</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				{error && (
					<div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-lg">
						{error}
					</div>
				)}

				<Input
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="you@example.com"
					required
				/>

				<Input
					label="Username"
					type="text"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					placeholder="your_username"
					helperText="Letters, numbers, and underscores only"
					required
				/>

				<Input
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="At least 8 characters"
					required
				/>

				<Button type="submit" variant="primary" fullWidth loading={isLoading}>
					Create account
				</Button>
			</form>

			<p className="text-center text-text-muted">
				Already have an account?{' '}
				<Link href="/login" className="text-primary-500 hover:underline">
					Sign in
				</Link>
			</p>
		</div>
	);
}
```

---

#### 1.23 Update Root Layout

**File:** `frontend/web/app/layout.tsx`

**Add import:**
```typescript
import { AuthProvider } from '@/components/auth/AuthProvider';
```

**Wrap children:**
```typescript
<body className={`${syne.variable} ${manrope.variable} antialiased bg-bg`}>
	<AuthProvider>{children}</AuthProvider>
</body>
```

---

## Environment Variables

### Backend (.env)
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

---

## Verification

### Backend Tests
```bash
# Register
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","username":"testuser"}'

# Login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get me (use token from login response)
curl http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Frontend Tests
1. Visit `/signup`, create account
2. Should redirect to `/` after signup
3. Visit `/login`, sign in
4. Check that auth state persists on refresh

---

## File Summary

### Backend - Create (4 files)
- `backend/api/src/modules/auth/auth.schema.ts`
- `backend/api/src/modules/auth/auth.service.ts`
- `backend/api/src/modules/auth/auth.controller.ts`
- `backend/api/src/modules/auth/auth.routes.ts`

### Backend - Modify (8 files)
- `backend/api/src/middleware/auth.ts`
- `backend/api/src/routes/v1/index.ts`
- `backend/api/src/modules/playlists/playlist.service.ts`
- `backend/api/src/modules/playlists/playlist.controller.ts`
- `backend/api/src/modules/playlists/playlist.routes.ts`
- `backend/api/src/modules/tracks/track.service.ts`
- `backend/api/src/modules/tracks/track.controller.ts`
- `backend/api/src/modules/tracks/track.routes.ts`
- `backend/api/src/modules/tracks/playlist-tracks.routes.ts`

### Frontend - Create (7 files)
- `frontend/web/store/auth.ts`
- `frontend/web/hooks/useAuth.ts`
- `frontend/web/components/auth/AuthProvider.tsx`
- `frontend/web/components/auth/ProtectedRoute.tsx`
- `frontend/web/app/(auth)/layout.tsx`
- `frontend/web/app/(auth)/login/page.tsx`
- `frontend/web/app/(auth)/signup/page.tsx`

### Frontend - Modify (2 files)
- `frontend/web/lib/api/client.ts`
- `frontend/web/hooks/index.ts`
- `frontend/web/app/layout.tsx`

---

## Future Phases

### Phase 2: Apple Music Integration
- OAuth setup for Apple Music
- MusicKit JS integration
- Playback controller implementation

### Phase 3: Spotify Integration
- OAuth setup for Spotify
- Spotify Web Playback SDK integration
- Unified playback across platforms
