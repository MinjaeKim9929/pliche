'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { MailIcon, LockIcon, UserIcon } from '@/components/common/Icons';

export default function SignupPage() {
	const [email, setEmail] = useState('');
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [touched, setTouched] = useState({
		email: false,
		username: false,
		password: false,
	});
	const [submitError, setSubmitError] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const { signUp } = useAuth();
	const router = useRouter();

	// Validation
	const errors = useMemo(() => {
		const errs: { email?: string; username?: string; password?: string } = {};

		// Email
		if (!email) {
			errs.email = 'Email is required';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			errs.email = 'Enter a valid email';
		}

		// Username
		if (!username) {
			errs.username = 'Username is required';
		} else if (username.length < 3) {
			errs.username = 'At least 3 characters';
		} else if (username.length > 20) {
			errs.username = 'Maximum 20 characters';
		} else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
			errs.username = 'Letters, numbers, underscores only';
		}

		// Password
		if (!password) {
			errs.password = 'Password is required';
		} else if (password.length < 8) {
			errs.password = 'At least 8 characters';
		}

		return errs;
	}, [email, username, password]);

	const isValid = Object.keys(errors).length === 0;

	const handleBlur = (field: 'email' | 'username' | 'password') => {
		setTouched((prev) => ({ ...prev, [field]: true }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setTouched({ email: true, username: true, password: true });

		if (!isValid) return;

		setSubmitError('');
		setIsLoading(true);

		try {
			await signUp(email, password, username);
			router.push('/');
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : 'Registration failed');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-8">
			{/* Branding */}
			<div className="text-center">
				<h1 className="font-syne font-extrabold text-3xl text-text-primary">PLISHE</h1>
				<p className="text-text-muted mt-2">Join the Groove</p>
			</div>

			{/* Form */}
			<form onSubmit={handleSubmit} className="space-y-4">
				{submitError && <div className="p-3 text-sm text-danger-500 bg-danger-500/10 rounded-lg">{submitError}</div>}

				<Input
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					onBlur={() => handleBlur('email')}
					placeholder="you@example.com"
					leftIcon={<MailIcon />}
					error={touched.email ? errors.email : undefined}
					required
				/>

				<Input
					label="Username"
					type="text"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					onBlur={() => handleBlur('username')}
					placeholder="your_username"
					leftIcon={<UserIcon />}
					error={touched.username ? errors.username : undefined}
					required
				/>

				<Input
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					onBlur={() => handleBlur('password')}
					placeholder="At least 8 characters"
					leftIcon={<LockIcon />}
					error={touched.password ? errors.password : undefined}
					required
				/>

				<Button type="submit" variant="primary" fullWidth loading={isLoading} disabled={!isValid}>
					Create account
				</Button>
			</form>

			{/* Footer */}
			<p className="text-center text-text-muted">
				Already have an account?{' '}
				<Link href="/login" className="text-primary-500 hover:underline font-medium">
					Sign in
				</Link>
			</p>
		</div>
	);
}
