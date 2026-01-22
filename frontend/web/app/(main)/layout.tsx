import { Navbar } from '@/components/layout/Navbar';

export default function MainLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="h-dvh flex flex-col bg-bg overflow-hidden">
			{/* Main content area - account for bottom navbar */}
			<main className="flex-1 overflow-hidden">{children}</main>
			<Navbar />
		</div>
	);
}
