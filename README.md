# CatDex - React Version

An interactive cat collection application built with React, Vite, and TailwindCSS.

## Features

- 🐱 **Cat Collection**: Browse and collect different cat breeds
- 🔍 **Smart Search**: Search cats by name, breed, or characteristics
- 🎯 **Collection Management**: Track your collected cats with persistent storage
- 📊 **Statistics**: View collection stats and progress
- 🎨 **Modern UI**: Responsive design with smooth animations
- ⚡ **Optimized API**: Efficient API requests (2-3 total calls)
- 📱 **Mobile Friendly**: Fully responsive design

## Tech Stack

- **Frontend**: React 19 with hooks
- **Build Tool**: Vite (fast development and optimized builds)
- **Styling**: TailwindCSS with custom animations
- **API**: TheCatAPI with axios
- **State Management**: Custom hooks and Context API
- **Storage**: localStorage for collection persistence

## Project Structure

```
src/
├── components/
│   ├── CatCard/
│   ├── CatGrid/
│   ├── CatModal/
│   ├── CollectedView/
│   ├── Header/
│   ├── LoadingSpinner/
│   └── StatsBar/
├── context/
│   └── CatContext.js
├── hooks/
│   ├── useCatAPI.js
│   ├── useCollection.js
│   ├── useDebounce.js
│   ├── useLocalStorage.js
│   └── useModal.js
├── services/
│   └── catAPIService.js
├── utils/
│   └── catUtils.js
├── App.jsx
├── main.jsx
└── index.css
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) in your browser

## Key Features

### API Optimization
- **Batch Image Loading**: Fetches all cat images efficiently in batches of 100
- **Fallback System**: Uses fallback images when API images fail
- **Minimal Requests**: Reduces ~68 individual requests to 2-3 total requests

### React Features
- **Custom Hooks**: Modular state management with useCatAPI, useCollection, useModal
- **Debounced Search**: Prevents excessive API calls during typing
- **Skeleton Loading**: Shows loading states while data fetches
- **Memoization**: Optimizes performance with React.memo and useMemo
- **Error Boundaries**: Graceful error handling

### UI/UX Improvements
- **Smooth Transitions**: All view changes and hover effects
- **Loading States**: Spinners and skeleton screens for better feedback
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Accessibility**: Focus states and keyboard navigation
- **Collection Persistence**: Automatic saving to localStorage

## Development

### Building for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Keyboard Shortcuts

- `Ctrl/Cmd + F`: Focus search input
- `Ctrl/Cmd + S`: Export collection (planned)
- `ESC`: Close modal

## Original vs React Comparison

| Feature | Original (Vanilla JS) | React Version |
|---------|---------------------|-------------|
| API Requests | 67-68 | 2-3 |
| State Management | Class properties | Custom hooks |
| DOM Updates | Manual manipulation | React state |
| Component Structure | Monolithic file | Modular components |
| Styling | Global CSS | TailwindCSS + custom |
| Performance | Manual optimization | Built-in optimizations |
| Developer Experience | Basic dev tools | React DevTools |

The React version maintains all original functionality while adding:
- Better code organization and maintainability
- Improved developer experience with React DevTools
- Enhanced performance with React's optimization features
- Modern development workflow with hot module replacement
- Type safety potential with TypeScript integration
