# Quick Start Guide

## Step 1: Install Node.js (if not installed)
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo bash -
sudo apt-get install -y nodejs
```

## Step 2: Install Dependencies
```bash
npm install
cd host && npm install && cd ..
cd profile-mf && npm install && cd ..
cd simulation-mf && npm install && cd ..
```

## Step 3: Start All Applications

Open 3 terminal windows:

**Terminal 1:**
```bash
cd host
npm start
```

**Terminal 2:**
```bash
cd profile-mf
npm start
```

**Terminal 3:**
```bash
cd simulation-mf
npm start
```

## Step 4: Open in Browser
Go to: http://localhost:3000

You should see:
- Pension Microfrontend Host (header)
- Profile Microfrontend section with user profile
- Simulation Microfrontend section with pension calculator

## Troubleshooting

### If ports are already in use:
- Change port in respective `webpack.config.js` file
- Host uses 3000, profile-mf uses 3001, simulation-mf uses 3002

### If you see "Cannot find module":
```bash
rm -rf node_modules package-lock.json
rm -rf host/node_modules host/package-lock.json
rm -rf profile-mf/node_modules profile-mf/package-lock.json
rm -rf simulation-mf/node_modules simulation-mf/package-lock.json
npm install
cd host && npm install && cd ..
cd profile-mf && npm install && cd ..
cd simulation-mf && npm install && cd ..
```

### If microfrontends don't load:
1. Make sure all 3 applications are running
2. Check browser console for CORS errors
3. Verify URLs in host/src/App.js match the ports you're using
