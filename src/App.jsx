import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { PointerLockControls, Environment } from '@react-three/drei'
import { Leva } from 'leva'
import * as THREE from 'three'

import PlayerController from './components/PlayerController'
import World from './components/World'
import MemoryFragment from './components/MemoryFragment'
import Anxiety from './components/Anxiety'
import PostProcessingEffects from './components/PostProcessingEffects'

function LoadingScreen() {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: '#000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      fontFamily: 'Courier New, monospace',
      color: '#fff'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#ff4444' }}>ECHO CHAMBER</h1>
        <p style={{ fontSize: '1rem', opacity: 0.7 }}>Loading psychological constructs...</p>
        <div style={{ fontSize: '0.8rem', marginTop: '2rem', opacity: 0.5 }}>
          Warning: Contains disturbing content
        </div>
      </div>
    </div>
  )
}

function Scene() {
  return (
    <>
      {/* Lighting Setup */}
      <ambientLight intensity={0.1} />
      <pointLight position={[10, 10, 10]} intensity={0.3} color="#ff4444" />
      <pointLight position={[-10, 5, -10]} intensity={0.2} color="#4444ff" />
      
      {/* Environment */}
      <Environment preset="night" />
      
      {/* Physics World */}
      <Physics gravity={[0, -9.81, 0]} debug={false}>
        {/* Player */}
        <PlayerController />
        
        {/* World Geometry */}
        <World />
        
        {/* Memory Fragments */}
        <MemoryFragment position={[5, 2, 5]} fragmentType="doorway" />
        <MemoryFragment position={[-3, 1, 8]} fragmentType="staircase" />
        <MemoryFragment position={[0, 3, -5]} fragmentType="window" />
        
        {/* Anxiety Entities */}
        <Anxiety position={[10, 1, 10]} fearType="abandonment" />
        <Anxiety position={[-8, 1, -8]} fearType="failure" />
      </Physics>
      
      {/* Controls */}
      <PointerLockControls />
      
      {/* Post Processing */}
      <PostProcessingEffects />
    </>
  )
}

export default function App() {
  return (
    <>
      <Canvas
        camera={{
          fov: 60,
          near: 0.1,
          far: 100,
          position: [0, 1.6, 0]
        }}
        style={{
          background: 'linear-gradient(180deg, #000 0%, #111 50%, #000 100%)'
        }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      
      {/* Loading Screen */}
      <Suspense fallback={<LoadingScreen />}>
        <div />
      </Suspense>
      
      {/* Development Controls */}
      <Leva hidden />
      
      {/* UI Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        color: '#fff',
        fontFamily: 'Courier New, monospace',
        fontSize: '0.8rem',
        opacity: 0.7,
        pointerEvents: 'none'
      }}>
        <div>WASD: Move</div>
        <div>Mouse: Look</div>
        <div>SHIFT: Echo Gaze</div>
        <div>E: Interact</div>
        <div>ESC: Release cursor</div>
      </div>
      
      {/* Trauma Warning */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        color: '#ff4444',
        fontFamily: 'Courier New, monospace',
        fontSize: '0.7rem',
        opacity: 0.8,
        pointerEvents: 'none',
        textAlign: 'right'
      }}>
        <div>⚠ PSYCHOLOGICAL CONTENT</div>
        <div style={{ fontSize: '0.6rem', marginTop: '5px' }}>
          Contains themes of trauma and anxiety
        </div>
      </div>
    </>
  )
}