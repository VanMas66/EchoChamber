# Echo Chamber - Trauma-Core Horror Game

A psychological horror experience built with React Three Fiber, React Three Drei, and Rapier physics engine.

## 🎮 Game Concept

**Echo Chamber** is a first-person psychological horror walking simulator where players navigate the shattered architecture of their own traumatic memories. The core mechanic revolves around **cognitive reframing** - literally manipulating memory fragments to change the environment and progress through the psychological landscape.

## 🔥 Core Features

### 🧠 Memory Fragment Manipulation
- Interactive crystalline memory shards that can be rotated and repositioned in 3D space
- Real-time environment transformation based on fragment manipulation
- Three fragment types: Doorway (phasing walls), Staircase (creating paths), Window (light revelation)

### 👻 Echo Gaze Mode
- Hold SHIFT to activate enhanced perception
- Reveals ghostly memory echoes and hidden interactive elements
- Distorted visual effects with chromatic aberration and noise
- Camera shake and psychological distress indicators

### 😰 Anxiety Entities
- Non-combative enemies representing psychological fears
- Morphing geometry that reacts to player proximity
- AI behavior with hunting, stalking, and wandering states
- Contact triggers trauma events and visual distortion

### 🎨 Trauma-Core Aesthetic
- Procedurally distorted geometry with psychological terrain
- VHS/digital decay post-processing effects
- Desaturated color palette with jarring accent colors
- Film grain, scanlines, and glitch effects
- Flickering psychological lighting

## 🛠 Technical Implementation

### Architecture
- **React Three Fiber (R3F)** - 3D rendering and scene management
- **React Three Drei** - Enhanced R3F components and utilities
- **Rapier Physics** - Realistic physics simulation and collision detection
- **Vite** - Fast development and build tooling
- **ESLint** - Code quality and consistency

### Key Components

#### Core Game Loop
- `App.jsx` - Main scene setup with canvas, physics, and post-processing
- `PlayerController.jsx` - First-person movement and interaction system
- `World.jsx` - Trauma-core environment with distorted geometry

#### Gameplay Systems
- `MemoryFragment.jsx` - Interactive memory manipulation mechanics
- `Anxiety.jsx` - AI-driven enemy entities with psychological behavior
- `PostProcessingEffects.jsx` - Visual distortion and trauma-core aesthetic

#### Custom Hooks
- `usePlayer.js` - Physics-based first-person controller with ray casting
- `useEchoGaze.js` - Echo Gaze mode with visual effects management
- `useFragmentInfluence.js` - Core puzzle logic for environmental manipulation

## 🎯 Gameplay Mechanics

### Controls
- **WASD** - Movement
- **Mouse** - Look around
- **SHIFT** - Activate Echo Gaze mode
- **E** - Interact with memory fragments
- **ESC** - Release cursor

### Objectives
1. Navigate through fragmented psychological spaces
2. Manipulate memory fragments to solve environmental puzzles
3. Avoid anxiety entities while progressing
4. Find and integrate the Core Memory Shard
5. Achieve psychological acceptance and escape the chamber

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation
```bash
# Clone the repository
git clone https://github.com/VanMas66/EchoChamber.git
cd EchoChamber

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

### Development
The game runs on `http://localhost:3000` in development mode with hot reloading enabled.

## 🎨 Art Direction

### Visual Style
- **Trauma-Core**: Distorted reality with psychological undertones
- **Liminal Spaces**: Unsettling, infinite hallways and broken rooms
- **Glitch Art**: Digital decay and corrupted memories
- **Psychological Horror**: Subtle fear through environmental storytelling

### Color Palette
- **Base**: Desaturated grays and browns for psychological numbness
- **Accents**: High-saturation reds (danger/anger), blues (sadness), greens (sickness)
- **Trauma Moments**: Inverted colors and chromatic aberration

## ⚠️ Content Warning

This game contains themes related to:
- Psychological trauma and anxiety
- Mental health struggles
- Disturbing visual effects
- Psychological horror elements

Player discretion is advised.

## 🔧 Technical Notes

### Performance Considerations
- Optimized for modern browsers with WebGL2 support
- Efficient physics simulation with Rapier WASM
- Dynamic LOD for complex geometry
- Post-processing pipeline optimization

### Browser Compatibility
- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📁 Project Structure

```
echo-chamber/
├── src/
│   ├── components/
│   │   ├── PlayerController.jsx    # First-person movement system
│   │   ├── World.jsx              # Trauma-core environment
│   │   ├── MemoryFragment.jsx     # Interactive memory manipulation
│   │   ├── Anxiety.jsx            # AI enemy entities
│   │   └── PostProcessingEffects.jsx # Visual distortion pipeline
│   ├── hooks/
│   │   ├── usePlayer.js           # Physics-based player controller
│   │   ├── useEchoGaze.js         # Echo Gaze mode management
│   │   └── useFragmentInfluence.js # Environmental manipulation logic
│   ├── App.jsx                    # Main scene setup
│   └── main.jsx                   # Application entry point
├── GAME_DESIGN.md                 # Complete game design document
├── README.md                      # Comprehensive documentation
└── package.json                   # Dependencies and scripts
```

## 📄 License

This project is created as a demonstration of trauma-core game design and advanced web-based 3D game development techniques.

## 🤝 Credits

**Droid-Assisted Development** - Implemented with AI assistance focusing on innovative trauma-core mechanics and psychological horror design.

Built with ❤️ and cutting-edge web technologies.

---

## 🏗️ Implementation Status

### ✅ Completed Features
- [x] Complete React Three Fiber setup with Rapier physics
- [x] First-person player controller with physics integration
- [x] Memory fragment manipulation system
- [x] Anxiety AI entities with morphing geometry
- [x] Echo Gaze mode with visual distortion
- [x] Post-processing trauma-core effects pipeline
- [x] Procedurally distorted world geometry
- [x] Complete project documentation

### 🎮 Ready to Play
1. Clone this repository
2. Run `npm install`
3. Run `npm run dev`
4. Navigate to `http://localhost:3000`
5. Experience the psychological horror of Echo Chamber

**Warning**: Contains disturbing psychological content. Player discretion advised.