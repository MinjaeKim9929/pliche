'use client';

import { useRef, useEffect, type ReactNode } from 'react';

interface FeedContainerProps {
	children: ReactNode;
	onEndReached?: () => void;
	onIndexChange?: (index: number) => void;
	className?: string;
}

export function FeedContainer({ children, onEndReached, onIndexChange, className = '' }: FeedContainerProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const sentinelRef = useRef<HTMLDivElement>(null);

	// Intersection observer for infinite scroll
	useEffect(() => {
		const sentinel = sentinelRef.current;
		if (!sentinel || !onEndReached) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					onEndReached();
				}
			},
			{ threshold: 0, rootMargin: '200px' },
		);

		observer.observe(sentinel);
		return () => observer.disconnect();
	}, [onEndReached]);

	// Track current index based on scroll position
	useEffect(() => {
		const container = containerRef.current;
		if (!container || !onIndexChange) return;

		const handleScroll = () => {
			const scrollTop = container.scrollTop;
			const itemHeight = window.innerHeight * 0.8;
			const newIndex = Math.round(scrollTop / itemHeight);
			onIndexChange(newIndex);
		};

		container.addEventListener('scroll', handleScroll, { passive: true });
		return () => container.removeEventListener('scroll', handleScroll);
	}, [onIndexChange]);

	return (
		<div
			ref={containerRef}
			className={`
          h-full
          overflow-y-scroll
          snap-y snap-mandatory
					overscroll-contain
          hide-scrollbar
					perspective-distant
					transform-3d
					relative
          ${className}
        `}
		>
			{/* Top crate edge */}
			<div
				className="sticky top-0 left-0 right-0 h-16 bg-linear-to-b from-bg via-bg/80       
  to-transparent z-40 pointer-events-none"
			/>

			{children}

			{/* Bottom crate edge */}
			<div
				className="sticky bottom-0 left-0 right-0 h-16 bg-linear-to-t from-bg via-bg/80    
  to-transparent z-40 pointer-events-none mb-20"
			/>

			{/* Sentinel for infinite scroll */}
			<div ref={sentinelRef} className="h-1" aria-hidden="true" />
		</div>
	);
}
