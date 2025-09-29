import { useRef, useState, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, useRapier } from '@react-three/rapier'
import { Text, Html } from '@react-three/drei'
import { useFragmentInfluence } from '../hooks/useFragmentInfluence'
import * as THREE from 'three'

const FRAGMENT_TYPES = {
  doorway: {
    color: '#ff4444',
    size: [0.8, 1.2, 0.2],
    influence: 'phaseWalls',
    description: 'Memory of Closure'
  },
  staircase: {
    color: '#44ff44',
    size: [1.0, 0.3, 1.0],
    influence: 'createStairs',
    description: 'Path to Understanding'
  },
  window: {
    color: '#4444ff',
    size: [1.2, 0.8, 0.1],
    influence: 'lightShaft',
    description: 'Glimpse of Truth'
  }
}

export default function MemoryFragment({ 
  position, 
  fragmentType = 'doorway',
  onInteract: _onInteract 
}) {
  const { camera, mouse } = useThree()
  const { world } = useRapier()
  
  const meshRef = useRef()
  const bodyRef = useRef()
  const glowRef = useRef()
  
  const [isBeingManipulated, setIsBeingManipulated] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [, setManipulationStartPos] = useState(null)
  
  const fragment = FRAGMENT_TYPES[fragmentType]
  const { applyInfluence, clearInfluence } = useFragmentInfluence(fragmentType, world)
  
  const manipulatedPosition = useRef(new THREE.Vector3())
  const manipulatedRotation = useRef(new THREE.Euler())

  // Floating animation
  useFrame((state) => {
    if (!meshRef.current || isBeingManipulated) return
    
    const time = state.clock.elapsedTime
    const originalY = position[1]
    
    // Gentle floating motion
    meshRef.current.position.y = originalY + Math.sin(time * 2) * 0.1
    meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.2
    
    // Pulsing glow effect
    if (glowRef.current) {
      glowRef.current.intensity = 0.5 + Math.sin(time * 3) * 0.3
    }
  })

  // Handle manipulation
  useFrame((state) => {
    if (!isBeingManipulated || !bodyRef.current) return
    
    // Get mouse position in world space
    const vector = new THREE.Vector3(mouse.x, mouse.y, 0.5)
    vector.unproject(camera)
    
    const dir = vector.sub(camera.position).normalize()
    const distance = -camera.position.z / dir.z
    const pos = camera.position.clone().add(dir.multiplyScalar(distance))
    
    // Update fragment position
    manipulatedPosition.current.copy(pos)
    manipulatedPosition.current.y = Math.max(0.5, pos.y) // Keep above ground
    
    // Apply rotation based on mouse movement
    manipulatedRotation.current.y += state.mouse.x * 0.01
    
    // Update physics body
    bodyRef.current.setTranslation(manipulatedPosition.current, true)
    bodyRef.current.setRotation(manipulatedRotation.current, true)
    
    // Apply environmental influence
    applyInfluence(manipulatedPosition.current, manipulatedRotation.current)
  })

  // Mouse interaction handlers
  const handlePointerDown = (event) => {
    event.stopPropagation()
    setIsBeingManipulated(true)
    setManipulationStartPos(new THREE.Vector3().copy(meshRef.current.position))
    manipulatedPosition.current.copy(meshRef.current.position)
    manipulatedRotation.current.copy(meshRef.current.rotation)
    
    // Disable physics body during manipulation
    if (bodyRef.current) {
      bodyRef.current.setEnabled(false)
    }
  }

  const handlePointerUp = () => {
    setIsBeingManipulated(false)
    
    // Re-enable physics
    if (bodyRef.current) {
      bodyRef.current.setEnabled(true)
    }
    
    // Clear environmental influence
    clearInfluence()
  }

  const handlePointerEnter = () => {
    setIsHovered(true)
    document.body.style.cursor = 'grab'
  }

  const handlePointerLeave = () => {
    setIsHovered(false)
    document.body.style.cursor = 'none'
  }

  // Interaction effects
  useEffect(() => {
    if (isBeingManipulated) {
      document.body.style.cursor = 'grabbing'
    } else if (isHovered) {
      document.body.style.cursor = 'grab'
    } else {
      document.body.style.cursor = 'none'
    }
  }, [isBeingManipulated, isHovered])

  return (
    <group>
      {/* Main fragment body */}
      <RigidBody
        ref={bodyRef}
        type="kinematicPosition"
        position={position}
        colliders="cuboid"
        sensor={false}
      >
        <mesh
          ref={meshRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          castShadow
        >
          <boxGeometry args={fragment.size} />
          <meshPhysicalMaterial
            color={fragment.color}
            emissive={fragment.color}
            emissiveIntensity={isHovered ? 0.3 : 0.1}
            transparent
            opacity={0.8}
            roughness={0.3}
            metalness={0.7}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </RigidBody>

      {/* Glow effect */}
      <pointLight
        ref={glowRef}
        position={position}
        color={fragment.color}
        intensity={0.5}
        distance={8}
        decay={2}
      />

      {/* Particle system for memory echoes */}
      <group position={position}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh
            key={i}
            position={[
              Math.sin(i / 8 * Math.PI * 2) * 2,
              Math.cos(i / 8 * Math.PI * 2) * 0.5,
              Math.cos(i / 8 * Math.PI * 2) * 2
            ]}
          >
            <sphereGeometry args={[0.05]} />
            <meshBasicMaterial
              color={fragment.color}
              transparent
              opacity={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* Interaction UI */}
      {isHovered && (
        <Html
          position={[position[0], position[1] + 1, position[2]]}
          center
          style={{
            color: '#fff',
            fontFamily: 'Courier New, monospace',
            fontSize: '12px',
            textAlign: 'center',
            background: 'rgba(0,0,0,0.7)',
            padding: '5px 10px',
            borderRadius: '3px',
            border: `1px solid ${fragment.color}`,
            pointerEvents: 'none'
          }}
        >
          <div>{fragment.description}</div>
          <div style={{ fontSize: '10px', opacity: 0.7, marginTop: '2px' }}>
            {isBeingManipulated ? 'Manipulating Memory...' : 'Click & Drag to Reframe'}
          </div>
        </Html>
      )}

      {/* Text label */}
      <Text
        position={[position[0], position[1] - 0.8, position[2]]}
        fontSize={0.15}
        color={fragment.color}
        anchorX="center"
        anchorY="middle"
        font="/fonts/courier-new.woff"
      >
        {fragmentType.toUpperCase()}
      </Text>
    </group>
  )
}