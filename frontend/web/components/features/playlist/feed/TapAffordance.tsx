'use client';

interface TapAffordanceProps {
	visible: boolean;
}

export function TapAffordance({ visible }: TapAffordanceProps) {
	if (!visible) return null;

	return (
		<div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-full text-white/80 text-xs pointer-events-none transition-opacity duration-300">
			{/* Tap/Click icon */}
			<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
				<path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<span>Tap to open</span>
		</div>
	);
}
