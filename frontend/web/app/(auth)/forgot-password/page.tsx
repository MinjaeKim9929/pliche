'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { MailIcon } from '@/components/common/Icons';

export default function ForgotPasswordPage() {
	const [email, setEmail] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitted, setIsSubmitted] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		// TODO: Implement password reset
		await new Promise((resolve) => setTimeout(resolve, 1000));

		setIsSubmitted(true);
		setIsLoading(false);
	};

	if (isSubmitted) {
		return (
			<div className="space-y-8 text-center">
				<h1 className="font-syne font-extrabold text-3xl text-text-primary">PLISHE</h1>

				<div>
					<h2 className="text-xl font-semibold text-text-primary">Check your email</h2>
					<p className="text-text-muted mt-2">
						We sent a password reset link to
						<br />
						<span className="text-text-primary font-medium">{email}</span>
					</p>
				</div>

				<Link href="/login">
					<Button variant="secondary" fullWidth>
						Back to sign in
					</Button>
				</Link>
			</div>
		);
	}

	return (
		<div className="space-y-8">
			<div className="text-center">
				<h1 className="font-syne font-extrabold text-3xl text-text-primary">PLISHE</h1>{' '}
			</div>

			<div className="text-center">
				<h2 className="text-xl font-semibold text-text-primary">Forgot password?</h2>
				<p className="text-text-muted mt-1">Enter your email and we&apos;ll send you a reset link</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				<Input
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="you@example.com"
					leftIcon={<MailIcon />}
					required
				/>

				<Button type="submit" variant="primary" fullWidth loading={isLoading}>
					Send reset link
				</Button>
			</form>

			<p className="text-center text-text-muted">
				Remember your password?{' '}
				<Link href="/login" className="text-primary-500 hover:underline font-medium">
					Sign in
				</Link>
			</p>
		</div>
	);
}
