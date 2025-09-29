import { useRef, useState, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

const FEAR_TYPES = {
  abandonment: {
    color: '#ff2222',
    size: 1.2,
    speed: 0.8,
    description: 'Fear of Being Left Behind',
    shape: 'morphing'
  },
  failure: {
    color: '#2222ff',
    size: 0.9,
    speed: 1.2,
    description: 'Fear of Not Being Good Enough',
    shape: 'spiky'
  },
  judgment: {
    color: '#ffff22',
    size: 1.5,
    speed: 0.6,
    description: 'Fear of Being Watched',
    shape: 'eyes'
  }
}

export default function Anxiety({ position, fearType = 'abandonment', onPlayerContact }) {
  const { camera } = useThree()
  
  const meshRef = useRef()
  const bodyRef = useRef()
  const originalVertices = useRef()
  
  const [isActive, setIsActive] = useState(true)
  
  const fear = FEAR_TYPES[fearType]
  const huntRadius = useRef(15)
  const aggroRadius = useRef(8)
  const contactRadius = useRef(1.5)

  // Create morphing geometry based on fear type
  const createAnxietyGeometry = () => {
    switch (fear.shape) {
      case 'morphing':
        return new THREE.SphereGeometry(fear.size, 16, 16)
      case 'spiky':
        return new THREE.OctahedronGeometry(fear.size, 2)
      case 'eyes':
        return new THREE.SphereGeometry(fear.size, 8, 8)
      default:
        return new THREE.SphereGeometry(fear.size, 12, 12)
    }
  }

  // Initialize geometry and store original vertices
  useEffect(() => {
    if (meshRef.current) {
      const geometry = meshRef.current.geometry
      originalVertices.current = geometry.attributes.position.array.slice()
    }
  }, [])

  // AI Behavior - Anxiety seeks and haunts the player
  useFrame((state, delta) => {
    if (!bodyRef.current || !isActive) return

    
    const anxietyPos = bodyRef.current.translation()
    const distanceToPlayer = Math.sqrt(
      Math.pow(anxietyPos.x - camera.position.x, 2) +
      Math.pow(anxietyPos.y - camera.position.y, 2) +
      Math.pow(anxietyPos.z - camera.position.z, 2)
    )

    // Behavioral states
    if (distanceToPlayer <= contactRadius.current) {
      // CONTACT - Trigger trauma event
      handlePlayerContact()
    } else if (distanceToPlayer <= aggroRadius.current) {
      // AGGRESSIVE PURSUIT
      pursuPlayer(delta, true)
    } else if (distanceToPlayer <= huntRadius.current) {
      // PASSIVE STALKING
      pursuPlayer(delta, false)
    } else {
      // WANDERING
      wanderRandomly(delta)
    }

    // Visual morphing based on player proximity
    morphGeometry(distanceToPlayer)
    
    // Floating/hovering motion
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      const hoverHeight = anxietyPos.y + Math.sin(time * 2 + position[0]) * 0.2
      bodyRef.current.setTranslation({ 
        x: anxietyPos.x, 
        y: hoverHeight, 
        z: anxietyPos.z 
      }, true)
    }
  })

  // AI Movement - Pursue player with anxiety-like behavior
  const pursuPlayer = (delta, aggressive = false) => {
    if (!bodyRef.current) return

    const anxietyPos = bodyRef.current.translation()
    const direction = new THREE.Vector3(
      camera.position.x - anxietyPos.x,
      0, // Don't pursue vertically
      camera.position.z - anxietyPos.z
    ).normalize()

    const moveSpeed = aggressive ? fear.speed * 1.5 : fear.speed * 0.7
    const erraticFactor = aggressive ? 0.3 : 0.1

    // Add erratic, anxious movement
    direction.x += (Math.random() - 0.5) * erraticFactor
    direction.z += (Math.random() - 0.5) * erraticFactor
    direction.normalize()

    // Apply movement
    const velocity = direction.multiplyScalar(moveSpeed * delta * 10)
    bodyRef.current.setLinvel({
      x: velocity.x,
      y: 0,
      z: velocity.z
    }, true)


  }

  // Random wandering when player is far
  const wanderRandomly = (delta) => {
    if (!bodyRef.current) return

    const time = Date.now() * 0.001
    const wanderForce = 0.5
    
    const velocity = {
      x: Math.sin(time * 0.7 + position[0]) * wanderForce * delta,
      y: 0,
      z: Math.cos(time * 0.5 + position[2]) * wanderForce * delta
    }

    bodyRef.current.setLinvel(velocity, true)
  }

  // Morphing geometry for psychological effect
  const morphGeometry = (distanceToPlayer) => {
    if (!meshRef.current || !originalVertices.current) return

    const geometry = meshRef.current.geometry
    const positions = geometry.attributes.position.array
    const intensity = Math.max(0, 1 - (distanceToPlayer / aggroRadius.current))

    for (let i = 0; i < positions.length; i += 3) {
      const originalX = originalVertices.current[i]
      const originalY = originalVertices.current[i + 1]
      const originalZ = originalVertices.current[i + 2]

      // Anxiety-based morphing
      const distortion = (Math.sin(Date.now() * 0.01 + i) * 0.1 + 
                         Math.cos(Date.now() * 0.007 + i) * 0.08) * intensity

      positions[i] = originalX + distortion
      positions[i + 1] = originalY + distortion * 0.5
      positions[i + 2] = originalZ + distortion
    }

    geometry.attributes.position.needsUpdate = true
  }

  // Handle contact with player - trauma event
  const handlePlayerContact = () => {
    console.log(`Player contacted by ${fearType} anxiety!`)
    
    // Trigger trauma effect
    if (onPlayerContact) {
      onPlayerContact(fearType)
    }

    // Temporary disable to prevent spam
    setIsActive(false)
    setTimeout(() => {
      setIsActive(true)
      // Teleport anxiety away
      if (bodyRef.current) {
        const respawnPos = [
          position[0] + (Math.random() - 0.5) * 20,
          position[1],
          position[2] + (Math.random() - 0.5) * 20
        ]
        bodyRef.current.setTranslation(respawnPos, true)
      }
    }, 3000)
  }

  return (
    <group>
      {/* Main Anxiety Body */}
      <RigidBody
        ref={bodyRef}
        type="dynamic"
        position={position}
        colliders="ball"
        mass={0.5}
        linearDamping={0.9}
        angularDamping={0.9}
        enabledRotations={[false, true, false]}
        onCollisionEnter={({ other }) => {
          // Check if collided with player
          if (other.rigidBodyObject?.name === 'player') {
            handlePlayerContact()
          }
        }}
      >
        <mesh
          ref={meshRef}
          geometry={createAnxietyGeometry()}
          castShadow
        >
          <meshPhysicalMaterial
            color={fear.color}
            emissive={fear.color}
            emissiveIntensity={0.2}
            transparent
            opacity={0.8}
            roughness={0.8}
            metalness={0.1}
            wireframe={fearType === 'judgment'}
          />
        </mesh>
      </RigidBody>

      {/* Anxiety Aura */}
      <mesh position={position} scale={aggroRadius.current}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color={fear.color}
          transparent
          opacity={0.05}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Sound Visualization Waves */}
      <group position={position}>
        {Array.from({ length: 3 }, (_, i) => (
          <mesh
            key={i}
            scale={(i + 1) * 2}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.8, 1, 16]} />
            <meshBasicMaterial
              color={fear.color}
              transparent
              opacity={0.1 - i * 0.03}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Eyes for judgment type */}
      {fearType === 'judgment' && (
        <group position={position}>
          <mesh position={[-0.3, 0.3, 0.8]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.3, 0.3, 0.8]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Pupils */}
          <mesh position={[-0.3, 0.3, 0.95]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
          <mesh position={[0.3, 0.3, 0.95]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        </group>
      )}

      {/* Trailing Particles */}
      <group position={position}>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh
            key={i}
            position={[
              Math.sin(i / 6 * Math.PI * 2) * 0.5,
              Math.cos(i / 6 * Math.PI * 2) * 0.3 - 0.5,
              Math.cos(i / 6 * Math.PI * 2) * 0.5
            ]}
          >
            <sphereGeometry args={[0.03]} />
            <meshBasicMaterial
              color={fear.color}
              transparent
              opacity={0.6}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}