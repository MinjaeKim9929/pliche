'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { MailIcon, LockIcon } from '@/components/common/Icons';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [touched, setTouched] = useState({ email: false, password: false });
	const [submitError, setSubmitError] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const { signIn } = useAuth();
	const router = useRouter();

	// Validation
	const errors = useMemo(() => {
		const errs: { email?: string; password?: string } = {};

		if (!email) {
			errs.email = 'Email is required';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			errs.email = 'Enter a valid email';
		}

		if (!password) {
			errs.password = 'Password is required';
		}

		return errs;
	}, [email, password]);

	const isValid = Object.keys(errors).length === 0;

	const handleBlur = (field: 'email' | 'password') => {
		setTouched((prev) => ({ ...prev, [field]: true }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setTouched({ email: true, password: true });

		if (!isValid) return;

		setSubmitError('');
		setIsLoading(true);

		try {
			await signIn(email, password);
			router.push('/');
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : 'Login failed');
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

				<div className="space-y-1">
					<Input
						label="Password"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						onBlur={() => handleBlur('password')}
						placeholder="Enter your password"
						leftIcon={<LockIcon />}
						error={touched.password ? errors.password : undefined}
						required
					/>
					<div className="text-right">
						<Link href="/forgot-password" className="text-sm text-text-muted hover:text-primary-500 transition-colors">
							Forgot password?
						</Link>
					</div>
				</div>

				<Button type="submit" variant="primary" fullWidth loading={isLoading} disabled={!isValid}>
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
