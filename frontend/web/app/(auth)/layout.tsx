export default function AuthLayout({ children }: { children: React.ReactNode }) {
	return (
		<div
			className="min-h-screen flex items-center justify-center bg-bg px-4 py-8"
			style={{
				background: `
        radical-gradient(circle at 50% 0%, rgba(255, 112, 82, 0.08) 0%, transparent 50%),
        var(--color-bg)
      `,
			}}
		>
			<div className="w-full max-w-md p-8 bg-surface rounded-2xl border border-border-subtle shadow-xl">{children}</div>
		</div>
	);
}
