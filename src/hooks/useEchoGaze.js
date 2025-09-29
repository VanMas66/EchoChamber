import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export function useEchoGaze() {
  const { camera, scene } = useThree()
  const echoGazeActive = useRef(false)
  const originalFog = useRef(null)

  // Store original scene settings
  useEffect(() => {
    originalFog.current = scene.fog ? { ...scene.fog } : null
  }, [scene])

  const activateEchoGaze = () => {
    if (echoGazeActive.current) return
    
    echoGazeActive.current = true
    
    // Enhance fog for psychological effect
    scene.fog = new THREE.Fog('#000', 1, 15)
    
    // Audio feedback (if implemented)
    // playEchoGazeSound()
  }

  const deactivateEchoGaze = () => {
    if (!echoGazeActive.current) return
    
    echoGazeActive.current = false
    
    // Restore original fog
    if (originalFog.current) {
      scene.fog = new THREE.Fog(
        originalFog.current.color,
        originalFog.current.near,
        originalFog.current.far
      )
    } else {
      scene.fog = null
    }
  }

  // Visual distortion effects during Echo Gaze
  useFrame((state) => {
    if (!echoGazeActive.current) return

    // Camera shake for psychological distress
    const intensity = 0.02
    camera.position.x += (Math.random() - 0.5) * intensity
    camera.position.y += (Math.random() - 0.5) * intensity
    camera.position.z += (Math.random() - 0.5) * intensity

    // Chromatic aberration simulation through slight camera offset
    const time = state.clock.elapsedTime
    const aberration = Math.sin(time * 10) * 0.001
    camera.setViewOffset(
      window.innerWidth, 
      window.innerHeight,
      aberration * window.innerWidth,
      aberration * window.innerHeight,
      window.innerWidth,
      window.innerHeight
    )
  })

  // Memory echo visibility system
  const createMemoryEcho = (position, type = 'ghost') => {
    const echoGeometry = type === 'ghost' 
      ? new THREE.SphereGeometry(0.5, 8, 8)
      : new THREE.BoxGeometry(1, 1, 1)

    const echoMaterial = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: echoGazeActive.current ? 0.3 : 0,
      wireframe: true
    })

    const echo = new THREE.Mesh(echoGeometry, echoMaterial)
    echo.position.copy(position)
    echo.userData.isMemoryEcho = true
    
    scene.add(echo)

    // Auto-remove after duration
    setTimeout(() => {
      scene.remove(echo)
      echoGeometry.dispose()
      echoMaterial.dispose()
    }, 5000)

    return echo
  }

  // Reveal hidden interactive elements
  const revealHiddenElements = () => {
    scene.traverse((child) => {
      if (child.userData.hiddenElement) {
        child.visible = echoGazeActive.current
        if (child.material) {
          child.material.opacity = echoGazeActive.current ? 0.5 : 0
        }
      }
    })
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scene.fog && originalFog.current) {
        scene.fog = new THREE.Fog(
          originalFog.current.color,
          originalFog.current.near,
          originalFog.current.far
        )
      }
    }
  }, [scene, originalFog])

  return {
    isActive: () => echoGazeActive.current,
    activate: activateEchoGaze,
    deactivate: deactivateEchoGaze,
    createMemoryEcho,
    revealHiddenElements
  }
}