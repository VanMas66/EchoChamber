# Echo Chamber - Game Design Document

## Core Concept & Narrative

**Game Title:** Echo Chamber  
**Genre:** Psychological Horror / Walking Simulator with Physics-Based Puzzles  
**Engine:** React Three Fiber (R3F) + React Three Drei + Rapier Physics  

### High-Concept
The player's mind is a shattered, physical space. Navigate the ever-shifting architecture of traumatic memories, confronting distorted manifestations of the past. The core mechanic is not combat, but **cognitive reframing**—literally manipulating memory fragments to change the environment and progress.

### The Story
The player character is undergoing experimental therapy to confront repressed childhood trauma. They are connected to a machine that visualizes their subconscious. The game world is the direct manifestation of their psyche.

- **The Trauma:** A core, painful memory (family abandonment, house fire, public humiliation)
- **The Goal:** Find and integrate the "Core Memory Shard" to achieve acceptance and "leave the chamber"

## Aesthetic & World Design (Trauma-Core)

### Visual Style
- **Core Aesthetic:** "Trauma-Core" through 3D environments - glitch art, surrealism, liminal spaces
- **Fragmented Geometry:** Walls that don't connect, floors at nauseating angles, infinite repeating rooms
- **Unsettling Textures:** Distorted, low-res textures (CRT static, mold, skin textures)
- **Color Palette:** Desaturated grays/browns punctuated by jarring high-saturation colors
- **VHS/Digital Decay:** Film grain, chromatic aberration, scanlines, random glitches

### Audio Design
- **Ambient Soundscape:** Dissonant, dynamic soundtrack with low drones, distorted whispers
- **Diegetic Sounds:** Breaking glass, distant laughter, distorted voices as triggers and guides

## Core Gameplay Mechanics

### 1. The Echo Gaze
- Hold Shift to activate "Echo Gaze"
- Visual world becomes more distorted (chromatic aberration, blur)
- **Memory echoes** become visible as semi-transparent, ghostly recreations
- Echoes have Rapier colliders - ghostly chairs can be climbed on

### 2. Memory Fragment Manipulation
- Glowing crystalline shards scattered throughout environment
- Interact with E key to enter manipulation mode
- **Manipulation:** Mouse control for rotation and repositioning in 3D space
- **Environment Warping:** As fragments move, the world changes in real-time
  - Rotating "Doorway Fragment" phases walls in/out of existence
  - Moving "Staircase Fragment" materializes physical stairs with Rapier colliders

### 3. The Anxieties (Enemies)
- Amorphous, shadowy entities representing specific fears
- Drawn to player movement and fragment manipulation
- **No Combat:** Contact causes visual distortion, inverted controls, teleportation to checkpoint
- **Rapier Integration:** Simple colliders - avoid using environment manipulation

## Technical Architecture

### Core Components
1. **App.jsx** - Main scene with R3F Canvas, Rapier physics, post-processing
2. **usePlayer.js** - Custom hook for movement, camera, Echo Gaze mode
3. **World.jsx** - Environment geometry with static Rapier colliders
4. **MemoryFragment.jsx** - Interactive fragments with kinematic physics
5. **Anxiety.jsx** - Enemy entities with dynamic physics and AI
6. **Custom Hooks:**
   - `useEchoGaze()` - Visual effects and sound management
   - `useFragmentInfluence()` - Core puzzle logic for world manipulation

### Key Technical Features
- Rapier physics world integration with R3F
- Dynamic world transformation based on fragment manipulation
- Post-processing pipeline for trauma-core aesthetic
- First-person camera with pointer lock controls
- Advanced audio system for psychological atmosphere

## Victory Conditions
- Locate and integrate the Core Memory Shard
- Successfully navigate through all traumatic memory spaces
- Achieve psychological acceptance and "escape" the chamber

## Target Experience
A 20-30 minute intense psychological journey that combines innovative physics-based puzzles with deep emotional storytelling, creating a unique "trauma-core" aesthetic that pushes the boundaries of web-based 3D gaming.