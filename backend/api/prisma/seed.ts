import { PrismaClient, PlaylistVisibility, JacketVariant } from '../src/generated/prisma';

const prisma = new PrismaClient({
	accelerateUrl: process.env.PRISMA_URL,
});

async function main() {
	console.log('🌱 Starting seed...');

	// Create demo users
	const user1 = await prisma.user.upsert({
		where: { email: 'demo@plishe.com' },
		update: {},
		create: {
			email: 'demo@plishe.com',
			username: 'demo_user',
			displayName: 'Demo User',
			bio: 'Music lover and playlist curator',
			profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
		},
	});

	const user2 = await prisma.user.upsert({
		where: { email: 'vinyl@plishe.com' },
		update: {},
		create: {
			email: 'vinyl@plishe.com',
			username: 'vinyl_collector',
			displayName: 'Vinyl Collector',
			bio: 'Digging through crates since 2010',
			profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vinyl',
		},
	});

	const user3 = await prisma.user.upsert({
		where: { email: 'groove@plishe.com' },
		update: {},
		create: {
			email: 'groove@plishe.com',
			username: 'groove_master',
			displayName: 'Groove Master',
			bio: 'Finding the perfect beat',
			profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=groove',
		},
	});

	console.log('✅ Users created');

	// Create tracks
	const tracks = await Promise.all([
		prisma.track.upsert({
			where: { isrc: 'USUM71703861' },
			update: {},
			create: {
				isrc: 'USUM71703861',
				title: 'Blinding Lights',
				artist: 'The Weeknd',
				album: 'After Hours',
				duration: 200040,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36',
				spotifyId: '0VjIjW4GlUZAMYd2vXMi3b',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USRC11700356' },
			update: {},
			create: {
				isrc: 'USRC11700356',
				title: 'As It Was',
				artist: 'Harry Styles',
				album: "Harry's House",
				duration: 167303,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273b46f74097655d7f353caab14',
				spotifyId: '4Dvkj6JhhA12EX05fT7y2e',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'QZES71982312' },
			update: {},
			create: {
				isrc: 'QZES71982312',
				title: 'Bad Guy',
				artist: 'Billie Eilish',
				album: 'When We All Fall Asleep, Where Do We Go?',
				duration: 194088,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b27350a3147b4edd7701a876c6ce',
				spotifyId: 'DBA12FA07A5',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USAT21900953' },
			update: {},
			create: {
				isrc: 'USAT21900953',
				title: 'Levitating',
				artist: 'Dua Lipa',
				album: 'Future Nostalgia',
				duration: 203807,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273bd26ede1ae69327010d49946',
				spotifyId: '39LLxExYz6ewLAcYrzQQyP',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USUG11600854' },
			update: {},
			create: {
				isrc: 'USUG11600854',
				title: 'Stay',
				artist: 'The Kid LAROI, Justin Bieber',
				album: 'F*CK LOVE 3: OVER YOU',
				duration: 141806,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273a91c10fe9472d9bd89802e5a',
				spotifyId: '5PjdY0CKGZdEuoNab3yDmX',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'GBUM72000430' },
			update: {},
			create: {
				isrc: 'GBUM72000430',
				title: 'Watermelon Sugar',
				artist: 'Harry Styles',
				album: 'Fine Line',
				duration: 174000,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273da5d5aeeabacacc1263c0f4b',
				spotifyId: '6UelLqGlWMcVH1E5c4H7lY',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USUG12101766' },
			update: {},
			create: {
				isrc: 'USUG12101766',
				title: 'Heat Waves',
				artist: 'Glass Animals',
				album: 'Dreamland',
				duration: 238805,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273712701c5e263efc8726b1464',
				spotifyId: '02MWAaffLxlfxAUY7c5dvx',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USUM72102656' },
			update: {},
			create: {
				isrc: 'USUM72102656',
				title: 'good 4 u',
				artist: 'Olivia Rodrigo',
				album: 'SOUR',
				duration: 178147,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273a91c10fe9472d9bd89802e5a',
				spotifyId: '4ZtFanR9U6ndgddUvNcjcG',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USWB12100038' },
			update: {},
			create: {
				isrc: 'USWB12100038',
				title: 'Peaches',
				artist: 'Justin Bieber ft. Daniel Caesar, Giveon',
				album: 'Justice',
				duration: 198082,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b2738e4f9ed15df2b4e4e4d5b3f7',
				spotifyId: '4iJyoBOLtHqaGxP12qzhQI',
			},
		}),
		prisma.track.upsert({
			where: { isrc: 'USUM72017867' },
			update: {},
			create: {
				isrc: 'USUM72017867',
				title: 'Mood',
				artist: '24kGoldn ft. iann dior',
				album: 'El Dorado',
				duration: 140533,
				coverUrl: 'https://i.scdn.co/image/ab67616d0000b273f11e0f7e25d6fb2837c50a1d',
				spotifyId: '3tjFYV6RSFtuktYl3ZtYcq',
			},
		}),
	]);

	console.log(`✅ ${tracks.length} tracks created`);

	// Create playlists with different variants
	const playlist1 = await prisma.playlist.create({
		data: {
			userId: user1.id,
			name: 'Summer Vibes 2024',
			description: 'Perfect tracks for sunny days',
			coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=400&fit=crop',
			visibility: PlaylistVisibility.PUBLIC,
			variant: JacketVariant.MODERN,
			trackCount: 5,
		},
	});

	const playlist2 = await prisma.playlist.create({
		data: {
			userId: user2.id,
			name: 'Late Night Grooves',
			description: 'Smooth beats for the evening',
			coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
			visibility: PlaylistVisibility.PUBLIC,
			variant: JacketVariant.CLASSIC,
			trackCount: 4,
		},
	});

	const playlist3 = await prisma.playlist.create({
		data: {
			userId: user3.id,
			name: 'Throwback Hits',
			description: 'Nostalgic tunes from the past',
			coverImage: 'https://images.unsplash.com/photo-1458560871784-56d23406c091?w=400&h=400&fit=crop',
			visibility: PlaylistVisibility.PUBLIC,
			variant: JacketVariant.VINTAGE,
			trackCount: 4,
		},
	});

	const playlist4 = await prisma.playlist.create({
		data: {
			userId: user1.id,
			name: 'Workout Energy',
			description: 'High energy tracks to keep you moving',
			coverImage: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop',
			visibility: PlaylistVisibility.PUBLIC,
			variant: JacketVariant.MODERN,
			trackCount: 3,
		},
	});

	const playlist5 = await prisma.playlist.create({
		data: {
			userId: user2.id,
			name: 'Chill Cafe',
			description: 'Relaxing background music',
			coverImage: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=400&fit=crop',
			visibility: PlaylistVisibility.PUBLIC,
			variant: JacketVariant.VINTAGE,
			trackCount: 3,
		},
	});

	console.log('✅ 5 playlists created');

	// Add tracks to playlists
	await prisma.playlistTrack.createMany({
		data: [
			// Summer Vibes 2024
			{ playlistId: playlist1.id, trackId: tracks[0].id, position: 0, addedById: user1.id },
			{ playlistId: playlist1.id, trackId: tracks[1].id, position: 1, addedById: user1.id },
			{ playlistId: playlist1.id, trackId: tracks[3].id, position: 2, addedById: user1.id },
			{ playlistId: playlist1.id, trackId: tracks[5].id, position: 3, addedById: user1.id },
			{ playlistId: playlist1.id, trackId: tracks[9].id, position: 4, addedById: user1.id },

			// Late Night Grooves
			{ playlistId: playlist2.id, trackId: tracks[2].id, position: 0, addedById: user2.id },
			{ playlistId: playlist2.id, trackId: tracks[4].id, position: 1, addedById: user2.id },
			{ playlistId: playlist2.id, trackId: tracks[6].id, position: 2, addedById: user2.id },
			{ playlistId: playlist2.id, trackId: tracks[8].id, position: 3, addedById: user2.id },

			// Throwback Hits
			{ playlistId: playlist3.id, trackId: tracks[0].id, position: 0, addedById: user3.id },
			{ playlistId: playlist3.id, trackId: tracks[3].id, position: 1, addedById: user3.id },
			{ playlistId: playlist3.id, trackId: tracks[5].id, position: 2, addedById: user3.id },
			{ playlistId: playlist3.id, trackId: tracks[7].id, position: 3, addedById: user3.id },

			// Workout Energy
			{ playlistId: playlist4.id, trackId: tracks[2].id, position: 0, addedById: user1.id },
			{ playlistId: playlist4.id, trackId: tracks[7].id, position: 1, addedById: user1.id },
			{ playlistId: playlist4.id, trackId: tracks[9].id, position: 2, addedById: user1.id },

			// Chill Cafe
			{ playlistId: playlist5.id, trackId: tracks[1].id, position: 0, addedById: user2.id },
			{ playlistId: playlist5.id, trackId: tracks[6].id, position: 1, addedById: user2.id },
			{ playlistId: playlist5.id, trackId: tracks[8].id, position: 2, addedById: user2.id },
		],
	});

	console.log('✅ Tracks added to playlists');
	console.log('🎉 Seed completed!');
}

main()
	.catch((e) => {
		console.error('❌ Seed failed:', e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
