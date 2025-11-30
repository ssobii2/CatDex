# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Core Development
- `npm run dev` - Start development server with hot reload
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint for code quality checks

### Environment Setup
- `npm install` - Install all dependencies
- Development server runs on http://localhost:5173

## Architecture Overview

This is a React 19 application built with Vite for an interactive cat collection game called CatDex. The app uses TheCatAPI to fetch cat data and images.

### Key Architectural Patterns

**Custom Hooks Architecture**: The application uses a custom hooks-based architecture for state management rather than Context API or external state libraries:
- `useCatAPI.js` - Manages API data fetching, search, filtering, and stats
- `useCollection.js` - Handles localStorage persistence of collected cats
- `useModal.js` - Controls modal state and interactions
- `useDebounce.js` - Optimizes search input performance
- `useLocalStorage.js` - Provides localStorage utilities

**Component Structure**: Modular component architecture with clear separation of concerns:
- `App.jsx` - Main orchestrator component that coordinates all hooks and renders views
- `Header/` - Navigation, search, breed filtering, and view switching
- `CatGrid/` - Paginated grid display with infinite scroll capability
- `CatCard/` - Individual cat cards with collection status
- `CatModal/` - Detailed cat view modal
- `CollectedView/` - Specialized view for user's collection
- `StatsBar/` - Collection statistics display

### API Integration

**Service Layer**: `catAPIService.js` provides a clean interface to TheCatAPI:
- Batch image fetching (100 images per request to minimize API calls)
- Fallback image system for API failures
- Breed information management
- Error handling with graceful degradation

**Performance Optimizations**:
- Debounced search (300ms delay) to prevent excessive API calls
- Batch image loading reducing ~68 individual requests to 2-3 total requests
- Memoized components and calculations using React.memo and useMemo
- Lazy loading with pagination (12 items per page initially)

### State Management Flow

The application uses a hook-based state management pattern where:
1. `App.jsx` acts as the orchestrator, calling multiple custom hooks
2. Each hook manages a specific domain (API data, collection, modal state)
3. Props are passed down from App.jsx to components
4. Components call callback functions to update state

### Data Flow
1. Initial load: Fetches all cat breeds and random images in batches
2. User interactions (search/filter): Updates local state, triggers re-render
3. Collection management: Uses localStorage for persistence
4. Modal interactions: Temporary overlay state without affecting main flow

### Styling System
- Uses TailwindCSS v4 for utility-first styling
- Custom animations and transitions in component files
- Responsive design with mobile-first approach
- Loading states and skeleton screens for better UX

### Development Notes

**Key Files for Modifications**:
- `src/App.jsx` - Main application logic and state coordination
- `src/hooks/useCatAPI.js` - API integration and data management
- `src/services/catAPIService.js` - External API communication
- `src/hooks/useCollection.js` - Collection persistence logic

**Performance Considerations**:
- The app is optimized for minimal API calls through batching
- Search and filtering operations are done client-side for responsiveness
- Images use fallback URLs when API fails
- Components are memoized to prevent unnecessary re-renders

**API Key**: The application uses TheCatAPI with the key embedded in `catAPIService.js`. For production deployment, consider moving this to environment variables.