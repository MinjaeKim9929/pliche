'use client';

import { useState } from 'react';
import { VinylJacket, Vinyl } from '@/components/features/playlist';
import { TrackList } from './TrackList';
import { FeedCardInfo } from './FeedCardInfo';
import { TapAffordance } from './TapAffordance';
import type { Playlist, PlaylistTrack, HomeVinylDisplayMode, JacketVariant } from '@/types/playlist';

interface FeedCardProps {
	playlist: Playlist;
	isExpanded: boolean;
	tracks: PlaylistTrack[];
	isLoadingTracks: boolean;
	onExpand: () => void;
	onCollapse: () => void;
	homeVinylDisplayMode?: HomeVinylDisplayMode;
	position: 'previous' | 'current' | 'next' | 'hidden';
}

const positionStyles = {
	previous: `
		opacity-70
		scale-[0.88]
		-translate-y-[15%]
		rotate-x-[8deg]
		pointer-events-none
		z-10
	`,
	current: `
		opacity-100
		scale-100
		translate-y-0
		rotate-x-0
		z-30
	`,
	next: `
		opacity-80
		scale-[0.92]
		translate-y-[10%]
		rotate-x-[-5deg]
		z-20
	`,
	hidden: `
		opacity-40
		scale-[0.8]
		pointer-events-none
		z-0
	`,
};

export function FeedCard({
	playlist,
	isExpanded,
	tracks,
	isLoadingTracks,
	onExpand,
	onCollapse,
	homeVinylDisplayMode = 'social',
	position,
}: FeedCardProps) {
	// Animation state: closed -> opening -> open -> closing -> closed
	const [animationState, setAnimationState] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed');

	// Handle tap on jacket or vinyl to toggle gatefold
	const handleClick = () => {
		if (isExpanded) {
			// Start closing animation
			setAnimationState('closing');
			// Wait for animation to complete, then collapse
			setTimeout(() => {
				onCollapse();
				setAnimationState('closed');
			}, 500);
		} else {
			// Start opening animation
			setAnimationState('opening');
			onExpand();
			// Mark as fully open after animation
			setTimeout(() => {
				setAnimationState('open');
			}, 500);
		}
	};

	// Map backend variant (uppercase) to component variant (lowercase)
	const variant = (playlist.variant?.toLowerCase() || 'modern') as JacketVariant;

	// Get CSS class for jacket based on animation state
	const getJacketAnimationClass = () => {
		switch (animationState) {
			case 'opening':
			case 'open':
				return 'gatefold-jacket-open';
			case 'closing':
				return 'gatefold-jacket-close';
			default:
				return '';
		}
	};

	// Get CSS class for vinyl based on animation state
	const getVinylAnimationClass = () => {
		switch (animationState) {
			case 'opening':
			case 'open':
				return 'gatefold-vinyl-reveal';
			case 'closing':
				return 'gatefold-vinyl-hide';
			default:
				return 'opacity-0';
		}
	};

	// Get CSS class for tracklist based on animation state
	const getTracklistAnimationClass = () => {
		switch (animationState) {
			case 'opening':
			case 'open':
				return 'gatefold-tracklist-show';
			case 'closing':
				return 'gatefold-tracklist-hide';
			default:
				return 'opacity-0 -translate-x-full';
		}
	};

	// Is the gatefold currently open or opening?
	const isOpen = animationState === 'open' || animationState === 'opening';

	return (
		<div
			className={`
					h-[80vh]                                                                        
          snap-center                                                                     
          flex flex-col items-center justify-center                                       
          px-4 py-4                                                                       
          transition-all duration-500 ease-out
					transform-3d
					backface-hidden
          ${positionStyles[position]} 
				`}
		>
			{/* Gatefold Container */}
			<div className="relative flex flex-col items-center max-w-4xl w-full">
				{/* Main Gatefold Area - Horizontal layout */}
				<div className="relative w-full flex items-center justify-center min-h-80">
					{/* LEFT: Tracklist Panel */}
					<div
						className={`absolute left-0 top-1/2 -translate-y-1/2 w-48 h-70 transition-all duration-500 ${getTracklistAnimationClass()}`}
						style={{ zIndex: 1 }}
					>
						<TrackList
							tracks={tracks}
							isLoading={isLoadingTracks}
							playlistName={playlist.name}
							creatorName={playlist.user.username}
							onClose={handleClick}
							variant="panel"
						/>
					</div>

					{/* CENTER: Jacket */}
					<div className={`relative z-20 ${getJacketAnimationClass()}`} style={{ transformOrigin: 'center center' }}>
						<VinylJacket
							variant={variant}
							size="xl"
							coverUrl={playlist.coverImage || undefined}
							coverAlt={`${playlist.name} cover`}
							showInfo={false}
							onClick={handleClick}
						/>
						{/* Show tap hint only on current card when closed */}
						<TapAffordance visible={position === 'current' && !isOpen} />
					</div>

					{/* RIGHT: Vinyl (hidden behind jacket initially) */}
					<div
						className={`absolute top-1/2 left-1/2 -translate-y-1/2 z-10 ${getVinylAnimationClass()}`}
						style={{ transformOrigin: 'center center' }}
						onClick={handleClick}
						onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleClick()}
						tabIndex={isOpen ? 0 : -1}
						role="button"
						aria-label={isOpen ? 'Close playlist' : undefined}
						aria-expanded={isOpen}
					>
						<Vinyl
							size="lg"
							coverUrl={playlist.coverImage || undefined}
							coverAlt={`${playlist.name} vinyl`}
							isSpinning={isOpen}
						/>
					</div>
				</div>

				{/* BOTTOM: Info Section (always visible) */}
				<div className="mt-6 w-full max-w-md">
					<FeedCardInfo playlist={playlist} mode={homeVinylDisplayMode} />
				</div>
			</div>
		</div>
	);
}
