import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { apiClient } from '@/lib/api';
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
			const {
				data: { session },
			} = await supabase.auth.getSession();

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
		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password,
		});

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
		await apiClient.post('/auth/register', {
			email,
			password,
			username,
		});

		await get().signIn(email, password);
	},

	signOut: async () => {
		await supabase.auth.signOut();
		apiClient.setAuthToken(null);
		set({
			user: null,
			session: null,
			isAuthenticated: false,
		});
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
