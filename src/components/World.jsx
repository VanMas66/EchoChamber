import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

// Procedural noise function for trauma-core distortion
function noise(x, y, z = 0) {
  return Math.sin(x * 0.1) * Math.cos(y * 0.1) * Math.sin(z * 0.1) * 0.5
}

function TraumaWall({ position, rotation, scale, color = '#333', distortion = 0.2 }) {
  const meshRef = useRef()
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(5, 3, 16, 16)
    const positions = geo.attributes.position.array
    
    // Apply trauma-core distortion
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]
      const y = positions[i + 1]
      
      // Add psychological distortion
      positions[i] += noise(x, y) * distortion
      positions[i + 1] += noise(y, x) * distortion * 0.5
      positions[i + 2] += noise(x + y, y - x) * distortion * 0.3
    }
    
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [distortion])

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle breathing effect
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.02)
    }
  })

  return (
    <RigidBody type="fixed" position={position} rotation={rotation} scale={scale}>
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshLambertMaterial 
          color={color} 
          transparent 
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
    </RigidBody>
  )
}

function FlickeringLight({ position, color, intensity = 0.5 }) {
  const lightRef = useRef()
  
  useFrame((state) => {
    if (lightRef.current) {
      // Flickering trauma light effect
      const flicker = 1 + Math.sin(state.clock.elapsedTime * 15) * 0.3 + 
                       Math.random() * 0.2
      lightRef.current.intensity = intensity * flicker
    }
  })

  return (
    <pointLight 
      ref={lightRef}
      position={position} 
      color={color} 
      intensity={intensity}
      distance={15}
      decay={2}
    />
  )
}

function DistortedFloor() {
  const meshRef = useRef()
  
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(50, 50, 32, 32)
    const positions = geo.attributes.position.array
    
    // Create unsettling floor distortion
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]
      const y = positions[i + 1]
      
      // Psychological terrain modification
      positions[i + 2] = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 0.5 +
                         noise(x, y) * 0.3
    }
    
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [])

  return (
    <RigidBody type="fixed">
      <mesh 
        ref={meshRef} 
        geometry={geometry} 
        rotation={[-Math.PI / 2, 0, 0]} 
        receiveShadow
      >
        <meshLambertMaterial 
          color="#1a1a1a" 
          transparent 
          opacity={0.8}
        />
      </mesh>
    </RigidBody>
  )
}

function InfiniteHallway({ position }) {
  const walls = []
  
  // Create a series of repeating, slightly different wall segments
  for (let i = 0; i < 20; i++) {
    const offset = i * 8
    const distortion = 0.1 + (i % 3) * 0.05
    const hue = (i * 30) % 360
    
    walls.push(
      <TraumaWall 
        key={`left-${i}`}
        position={[position[0] - 4, position[1], position[2] + offset]}
        rotation={[0, 0, 0]}
        distortion={distortion}
        color={`hsl(${hue}, 20%, 15%)`}
      />,
      <TraumaWall 
        key={`right-${i}`}
        position={[position[0] + 4, position[1], position[2] + offset]}
        rotation={[0, Math.PI, 0]}
        distortion={distortion}
        color={`hsl(${hue + 180}, 20%, 15%)`}
      />
    )
  }
  
  return <>{walls}</>
}

function FragmentedRoom({ position }) {
  return (
    <group position={position}>
      {/* Broken walls that don't quite connect */}
      <TraumaWall 
        position={[0, 1.5, -5]} 
        scale={[0.8, 1, 1]}
        distortion={0.3}
        color="#2a1a1a"
      />
      <TraumaWall 
        position={[0, 1.5, 5]} 
        rotation={[0, Math.PI, 0]}
        scale={[0.9, 1.2, 1]}
        distortion={0.25}
        color="#1a2a1a"
      />
      <TraumaWall 
        position={[-5, 1.5, 0]} 
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.1, 0.8, 1]}
        distortion={0.35}
        color="#1a1a2a"
      />
      
      {/* Flickering trauma lights */}
      <FlickeringLight position={[0, 3, 0]} color="#ff4444" intensity={0.8} />
      <FlickeringLight position={[-3, 2, -3]} color="#4444ff" intensity={0.5} />
    </group>
  )
}

export default function World() {
  return (
    <>
      {/* Debug cube to ensure something is visible */}
      <mesh position={[0, 1, -3]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#ff4444" />
      </mesh>
      
      {/* Simple visible floor for debugging */}
      <RigidBody type="fixed" position={[0, -0.5, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[20, 1, 20]} />
          <meshLambertMaterial color="#333333" />
        </mesh>
      </RigidBody>
      
      {/* Ground */}
      <DistortedFloor />
      
      {/* Main fragmented room */}
      <FragmentedRoom position={[0, 0, 0]} />
      
      {/* Infinite hallway effect */}
      <InfiniteHallway position={[0, 0, 10]} />
      
      {/* Floating anxiety platforms */}
      <RigidBody type="fixed" position={[8, 3, 8]}>
        <mesh castShadow>
          <boxGeometry args={[2, 0.2, 2]} />
          <meshLambertMaterial color="#4a0a0a" transparent opacity={0.7} />
        </mesh>
      </RigidBody>
      
      <RigidBody type="fixed" position={[-6, 2, 12]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.2, 1.5]} />
          <meshLambertMaterial color="#0a0a4a" transparent opacity={0.7} />
        </mesh>
      </RigidBody>
      
      {/* Ceiling fragments */}
      <TraumaWall 
        position={[0, 6, 0]} 
        rotation={[Math.PI / 2, 0, 0]}
        scale={[2, 2, 1]}
        distortion={0.4}
        color="#0f0f0f"
      />
      
      {/* Memory echo walls (partially transparent) */}
      <group>
        <TraumaWall 
          position={[3, 1.5, 3]} 
          rotation={[0, Math.PI / 4, 0]}
          scale={[0.5, 0.8, 1]}
          distortion={0.2}
          color="#444"
        />
        <mesh position={[3, 1.5, 3]} rotation={[0, Math.PI / 4, 0]} scale={[0.5, 0.8, 1]}>
          <planeGeometry args={[2.5, 2.4]} />
          <meshBasicMaterial 
            color="#ff4444" 
            transparent 
            opacity={0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  )
}