# Pension Microfrontend Project

A React-based microfrontend architecture using Redux, Redux-Saga, and Emotion for styling.

## Project Structure

```
pension-mf/
│
├── host/                   # Host application (port 3000)
│   ├── src/
│   │   ├── store/         # Redux store configuration
│   │   ├── dynostore/     # Dynamic reducer management
│   │   ├── loader/        # Microfrontend loader component
│   │   ├── App.js         # Main application component
│   │   └── index.js       # Entry point
│   └── webpack.config.js
│
├── profile-mf/            # Profile microfrontend (port 3001)
│   ├── src/
│   │   ├── reducers/      # Redux reducers
│   │   ├── sagas/         # Redux-Saga middleware
│   │   ├── components/    # React components
│   │   └── mount.js       # Mount/unmount logic
│   └── webpack.config.js
│
└── simulation-mf/         # Simulation microfrontend (port 3002)
    ├── src/
    │   ├── reducers/      # Redux reducers
    │   ├── sagas/         # Redux-Saga middleware
    │   ├── components/    # React components
    │   └── mount.js       # Mount/unmount logic
    └── webpack.config.js
```

## Prerequisites

1. **Install Node.js and npm** (if not already installed):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo bash -
   sudo apt-get install -y nodejs
   ```

2. **Verify installation**:
   ```bash
   node --version
   npm --version
   ```

## Installation

1. **Install all dependencies**:
   ```bash
   npm install
   ```

2. **Install dependencies for all workspaces**:
   ```bash
   npm run install:all
   ```

   Or install individually:
   ```bash
   cd host && npm install
   cd ../profile-mf && npm install
   cd ../simulation-mf && npm install
   ```

## Running the Application

### Option 1: Run all applications at once
```bash
npm run start:all
```

### Option 2: Run individually (recommended for development)

**Terminal 1 - Host Application:**
```bash
npm run start:host
# or
cd host && npm start
```

**Terminal 2 - Profile Microfrontend:**
```bash
npm run start:profile
# or
cd profile-mf && npm start
```

**Terminal 3 - Simulation Microfrontend:**
```bash
npm run start:simulation
# or
cd simulation-mf && npm start
```

### Access the Applications

- **Host Application**: http://localhost:3000
- **Profile Microfrontend**: http://localhost:3001
- **Simulation Microfrontend**: http://localhost:3002

## Building for Production

### Build all applications:
```bash
npm run build:all
```

### Build individually:
```bash
npm run build:host
npm run build:profile
npm run build:simulation
```

## Key Technologies

- **React 18**: UI library
- **Redux**: State management
- **Redux-Saga**: Side effects management
- **Redux-Subspace**: Isolated Redux stores for microfrontends
- **Redux-Dynostore**: Dynamic reducer injection
- **Emotion**: CSS-in-JS styling
- **Webpack 5**: Module bundler
- **Babel**: JavaScript transpiler

## Architecture Highlights

### Host Application
- Manages the main Redux store
- Dynamically loads and mounts microfrontends
- Provides shared state management through dynostore

### Microfrontends (Profile & Simulation)
- Self-contained applications with their own reducers and sagas
- Dynamically attach/detach from host store
- Use Redux-Subspace for state isolation
- Export mount/unmount functions for lifecycle management

## WSL Compatibility

This project is fully compatible with Windows Subsystem for Linux (WSL). Make sure to:
1. Run all commands in your WSL terminal
2. Access applications through `localhost` in your Windows browser
3. Ensure ports 3000, 3001, and 3002 are not blocked by firewall

## Troubleshooting

### Port already in use
If you get a port conflict error, you can change the port in the respective `webpack.config.js` file.

### CORS issues
CORS headers are already configured in webpack dev server. If you still face issues, check your browser console.

### Module not found errors
Run `npm install` in the root and all subdirectories to ensure all dependencies are installed.

## Development Notes

- The host application loads microfrontends dynamically via script tags
- Each microfrontend exposes a global object with `mount` and `unmount` methods
- State is managed through a shared Redux store with dynamic reducer injection
- Microfrontends use Redux-Subspace to isolate their state slices
