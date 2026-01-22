'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { supabase } from '@/lib/supabase';

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const initialize = useAuthStore((state) => state.initialize);
	const setSession = useAuthStore((state) => state.setSession);

	useEffect(() => {
		// Initialize auth state on mount
		initialize();

		// Listen for auth changes (login/logout from other tabs, token refresh)
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((event, session) => {
			if (event === 'SIGNED_OUT') {
				setSession(null);
			} else if (session) {
				setSession(session);
			}
		});

		// Cleanup subscription on unmount
		return () => {
			subscription.unsubscribe();
		};
	}, [initialize, setSession]);

	return <>{children}</>;
}
