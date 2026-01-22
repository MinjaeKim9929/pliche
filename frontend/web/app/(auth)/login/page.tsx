'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { MailIcon, LockIcon } from '@/components/common/Icons';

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
		<div className="space-y-8">
			{/* Branding */}
			<div className="text-center">
				<h1 className="font-syne font-extrabold text-3xl text-text-primary">PLISHE</h1>
				<p className="text-text-muted mt-2">Welcome back</p>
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

				<div className="space-y-1">
					<Input
						label="Password"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						placeholder="Enter your password"
						leftIcon={<LockIcon />}
						required
					/>
					<div className="text-right">
						<Link href="/forgot-password" className="text-sm text-text-muted hover:text-primary-500 transition-colors">
							Forgot password?
						</Link>
					</div>
				</div>

				<Button type="submit" variant="primary" fullWidth loading={isLoading}>
					Sign in
				</Button>
			</form>

			{/* Footer */}
			<p className="text-center text-text-muted">
				Don&apos;t have an account?{' '}
				<Link href="/signup" className="text-primary-500 hover:underline font-medium">
					Sign up
				</Link>
			</p>
		</div>
	);
}
