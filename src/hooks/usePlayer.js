import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'

export function usePlayer() {
  const { camera, gl } = useThree()
  const { rapier, world } = useRapier()
  
  // Create refs for the rigid body (will be used in PlayerController component)
  const playerBodyRef = useRef()
  
  const [, getKeys] = useKeyboardControls()
  
  const velocity = useRef([0, 0, 0])
  const direction = useRef(new THREE.Vector3())
  const frontVector = useRef(new THREE.Vector3())
  const sideVector = useRef(new THREE.Vector3())
  const speed = useRef(7) // Increased speed for better FPS feel
  const isGrounded = useRef(false)
  const echoGazeActive = useRef(false)
  const cameraOffset = useRef(new THREE.Vector3(0, 0.8, 0)) // Offset for FPS camera

  // Ray casting for ground detection
  useFrame((state, delta) => {
    if (!playerBodyRef.current || !world) return

    const { forward, backward, left, right, jump, echoGaze } = getKeys()
    
    // Update Echo Gaze state
    echoGazeActive.current = echoGaze

    // Get current velocity
    const currentVel = playerBodyRef.current.linvel()
    velocity.current = [currentVel.x, currentVel.y, currentVel.z]

    // Ground detection with raycast
    const origin = playerBodyRef.current.translation()
    const dir = { x: 0, y: -1, z: 0 }
    const ray = new rapier.Ray(origin, dir)
    const hit = world.castRay(ray, 2.0, true)
    isGrounded.current = hit && hit.toi < 1.2

    // Movement calculation
    frontVector.current.set(0, 0, Number(backward) - Number(forward))
    sideVector.current.set(Number(left) - Number(right), 0, 0)
    
    direction.current
      .subVectors(frontVector.current, sideVector.current)
      .normalize()
      .multiplyScalar(speed.current * delta)
      .applyEuler(camera.rotation)

    // Apply movement
    playerBodyRef.current.setLinvel({
      x: direction.current.x,
      y: velocity.current[1], // Preserve vertical velocity
      z: direction.current.z
    })

    // Jumping
    if (jump && isGrounded.current) {
      playerBodyRef.current.setLinvel({
        x: velocity.current[0],
        y: 8,
        z: velocity.current[2]
      })
    }

    // Update camera position to follow player
    const pos = playerBodyRef.current.translation()
    camera.position.set(pos.x, pos.y + 0.5, pos.z)
  })

  // Interaction raycast system
  const interact = () => {
    if (!world || !camera) return null

    const origin = camera.position
    const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)
    
    const ray = new rapier.Ray(origin, direction)
    const hit = world.castRay(ray, 5.0, true, rapier.QueryFilterFlags.EXCLUDE_SENSORS)
    
    return hit
  }

  return {
    playerBodyRef,
    isGrounded: () => isGrounded.current,
    echoGazeActive: () => echoGazeActive.current,
    interact,
    velocity: () => velocity.current
  }
}