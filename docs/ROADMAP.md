# Plishe Development Roadmap

## Timeline Overview

| Phase | Focus | Weeks |
|-------|-------|-------|
| 1 | MVP Foundation | 1-4 |
| 2 | Streaming Integration & Playback | 5-8 |
| 3 | Real-time & Social | 9-12 |
| 4 | Polish & Deployment | 13-16 |

---

## Phase 1: MVP Foundation (Weeks 1-4)

### Week 1: Project Setup

- [x] Initialize monorepo with npm workspaces
- [x] Set up TypeScript, ESLint, Prettier
- [x] Configure Prisma with Supabase
- [x] Create database schema and migrations

### Week 2: Authentication

- [ ] Implement Supabase Auth integration
- [ ] Create auth middleware for Express
- [ ] Set up JWT verification flow
- [ ] Build login/signup UI components

### Week 3: Core Backend

- [ ] Users module (CRUD, profile)
- [ ] Playlists module (CRUD)
- [ ] Tracks module (search, add/remove)
- [ ] Set up Zod validation schemas

### Week 4: Core Frontend

- [ ] Set up Next.js with App Router
- [ ] Create API client with SWR
- [ ] Build playlist management UI
- [ ] Implement Zustand stores

---

## Phase 2: Streaming Integration & Playback (Weeks 5-8)

### Week 5: Spotify Integration + OAuth

- [ ] Implement Spotify OAuth flow
- [ ] Build track search via Spotify API
- [ ] Create playlist import from Spotify
- [ ] Implement playlist export to Spotify

### Week 6: Spotify Playback

- [ ] Integrate Spotify Web Playback SDK
- [ ] Build unified PlaybackController interface
- [ ] Implement playback state management (Zustand)
- [ ] Create Mini Player component

### Week 7: Additional Platforms

- [ ] Apple Music OAuth + MusicKit JS integration
- [ ] YouTube Music OAuth + IFrame API integration
- [ ] Unified track matching (ISRC + fuzzy)
- [ ] Cross-platform search UI

### Week 8: Full-Screen Player & Platform Fallback

- [ ] Build Full-Screen Player component
- [ ] Implement platform fallback logic
- [ ] Queue management across platforms
- [ ] User preferred platform settings

---

## Phase 3: Real-time & Social (Weeks 9-12)

### Week 9: Socket.io Setup

- [ ] Configure Socket.io server
- [ ] Implement playlist rooms
- [ ] Set up Redis pub/sub for scaling
- [ ] Create client-side Socket hooks

### Week 10: Real-time Collaboration

- [ ] Implement track add/remove events
- [ ] Build reorder functionality
- [ ] Add presence indicators
- [ ] Handle conflict resolution

### Week 11: Social Features

- [ ] Follow/unfollow API
- [ ] Likes system
- [ ] Comments system
- [ ] Activity notifications

### Week 12: Feed & Discovery

- [ ] Feed algorithm (followed users' playlists)
- [ ] Infinite scroll implementation
- [ ] Trending playlists
- [ ] User recommendations

---

## Phase 4: Polish & Deployment (Weeks 13-16)

### Week 13: Playlist Aggregation

- [ ] Platform playlist import UI
- [ ] Auto-sync from source playlists
- [ ] Indexed playlist discovery
- [ ] Search improvements

### Week 14: Performance & Testing

- [ ] Database query optimization
- [ ] Implement caching layer (Redis)
- [ ] Unit tests for services
- [ ] Integration tests for APIs
- [ ] E2E tests for critical flows

### Week 15: Security & Monitoring

- [ ] Security audit
- [ ] Set up Sentry
- [ ] Configure monitoring
- [ ] Rate limiting fine-tuning

### Week 16: Deployment

- [ ] Production deployment
- [ ] CI/CD pipeline
- [ ] Documentation
- [ ] Beta launch

---

## Future Phases (Post-MVP)

### Phase 2+ Features
- Mobile applications (React Native)
- Taste Match algorithm
- Playlist Challenges
- AI Recommendation Algorithm

### Phase 3+ Features
- Additional streaming services (TIDAL, Amazon Music)
- Local/uploaded music file support
