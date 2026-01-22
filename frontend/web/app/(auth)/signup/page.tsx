'use client';

import { useState } from 'react';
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
		<div className="space-y-8">
			{/* Branding */}
			<div className="text-center">
				<h1 className="font-syne font-extrabold text-3xl text-text-primary">PLISHE</h1>
				<p className="text-text-muted mt-2">Join the Groove</p>
			</div>

			{/* Form */}
			<form onSubmit={handleSubmit} className="space-y-4">
				{error && <div className="p-3 text-sm text-danger-500 bg-danger-500/10 rounded-lg">{error}</div>}

				<Input
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="you@example.com"
					leftIcon={<MailIcon />}
					required
				/>

				<Input
					label="Username"
					type="text"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					placeholder="your_username"
					leftIcon={<UserIcon />}
					helperText="Letters, numbers, and underscores only"
					required
				/>

				<Input
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="At least 8 characters"
					leftIcon={<LockIcon />}
					required
				/>

				<Button type="submit" variant="primary" fullWidth loading={isLoading}>
					Create account
				</Button>
			</form>

			{/* Terms */}
			<p className="text-center text-xs text-text-muted">
				By signing up, you agree to our{' '}
				<Link href="/terms" className="text-primary-500 hover:underline">
					Terms of Service
				</Link>{' '}
				and{' '}
				<Link href="/privacy" className="text-primary-500 hover:underline">
					Privacy Policy
				</Link>
			</p>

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
