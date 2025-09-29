import { useRef, useCallback, useMemo } from 'react'
import * as THREE from 'three'

export function useFragmentInfluence(fragmentType, world) {
  const influencedObjects = useRef(new Set())
  const originalStates = useRef(new Map())

  // Query nearby Rapier rigid bodies
  const findNearbyBodies = useCallback((position, radius = 5) => {
    if (!world) return []

    const nearbyBodies = []
    const queryPoint = position
    
    // Use Rapier's intersection queries to find nearby colliders
    world.intersectionsWithPoint(queryPoint, (handle) => {
      const body = world.getCollider(handle).parent()
      if (body) {
        const bodyPos = body.translation()
        const distance = Math.sqrt(
          Math.pow(bodyPos.x - position.x, 2) +
          Math.pow(bodyPos.y - position.y, 2) +
          Math.pow(bodyPos.z - position.z, 2)
        )
        
        if (distance <= radius) {
          nearbyBodies.push(body)
        }
      }
      return true // Continue iteration
    })

    return nearbyBodies
  }, [world])

  // Fragment influence implementations
  const fragmentInfluences = useMemo(() => ({
    doorway: {
      // Phase walls in and out of existence
      applyInfluence: (position, rotation) => {
        const nearbyBodies = findNearbyBodies(position, 8)
        
        nearbyBodies.forEach(body => {
          // Store original state if not already stored
          if (!originalStates.current.has(body.handle)) {
            originalStates.current.set(body.handle, {
              enabled: body.isEnabled(),
              position: body.translation(),
              rotation: body.rotation()
            })
          }

          // Calculate phase effect based on fragment rotation
          const phaseIntensity = Math.abs(Math.sin(rotation.y))
          const shouldPhase = phaseIntensity > 0.5

          // Phase walls by disabling/enabling colliders
          if (shouldPhase) {
            body.setEnabled(false)
            // Visual indication could be added here
          } else {
            body.setEnabled(true)
          }

          influencedObjects.current.add(body.handle)
        })
      },

      clearInfluence: () => {
        influencedObjects.current.forEach(handle => {
          const originalState = originalStates.current.get(handle)
          if (originalState) {
            const body = world.getRigidBody(handle)
            if (body) {
              body.setEnabled(originalState.enabled)
            }
          }
        })
      }
    },

    staircase: {
      // Create temporary stairs/platforms
      applyInfluence: (position, rotation) => {
        // Create dynamic stair steps
        const stepCount = 5
        const stepHeight = 0.3
        const stepDepth = 1.0

        for (let i = 0; i < stepCount; i++) {
          const stepY = position.y + (i * stepHeight)
          const stepZ = position.z + (i * stepDepth * Math.cos(rotation.y))
          const stepX = position.x + (i * stepDepth * Math.sin(rotation.y))

          // Check if step already exists at this location
          const existingStep = Array.from(influencedObjects.current)
            .find(handle => {
              const body = world.getRigidBody(handle)
              if (body) {
                const pos = body.translation()
                return Math.abs(pos.x - stepX) < 0.5 && 
                       Math.abs(pos.y - stepY) < 0.2 && 
                       Math.abs(pos.z - stepZ) < 0.5
              }
              return false
            })

          if (!existingStep) {
            // Create new step (would need to be implemented with dynamic body creation)
            // This is a simplified representation
            console.log(`Creating step at ${stepX}, ${stepY}, ${stepZ}`)
          }
        }
      },

      clearInfluence: () => {
        // Remove created stairs
        influencedObjects.current.forEach(handle => {
          const body = world.getRigidBody(handle)
          if (body && body.userData?.isTemporaryStair) {
            world.removeRigidBody(handle)
          }
        })
      }
    },

    window: {
      // Create light shafts and reveal hidden areas
      applyInfluence: (position, rotation) => {
        const lightDirection = new THREE.Vector3(
          Math.sin(rotation.y),
          -0.5,
          Math.cos(rotation.y)
        ).normalize()

        // Cast light ray to reveal hidden objects
        const rayOrigin = position
        const rayDirection = lightDirection
        
        // Use Rapier raycast to find illuminated objects
        if (world) {
          const ray = new world.constructor.Ray(rayOrigin, rayDirection)
          const hit = world.castRay(ray, 10.0, true)
          
          if (hit) {
            const hitBody = hit.collider.parent()
            
            // Store original state
            if (!originalStates.current.has(hitBody.handle)) {
              originalStates.current.set(hitBody.handle, {
                material: null // Would store material properties
              })
            }

            // Illuminate the object (visual effect)
            // This would affect the material in the rendering layer
            console.log('Illuminating object at hit point')
            
            influencedObjects.current.add(hitBody.handle)
          }
        }
      },

      clearInfluence: () => {
        // Remove illumination effects
        influencedObjects.current.forEach(handle => {
          const originalState = originalStates.current.get(handle)
          if (originalState) {
            // Restore original material properties
            console.log('Restoring original illumination')
          }
        })
      }
    }
  }), [findNearbyBodies, world])

  const applyInfluence = useCallback((position, rotation) => {
    const influence = fragmentInfluences[fragmentType]
    if (influence && influence.applyInfluence) {
      influence.applyInfluence(position, rotation)
    }
  }, [fragmentType, fragmentInfluences])

  const clearInfluence = useCallback(() => {
    const influence = fragmentInfluences[fragmentType]
    if (influence && influence.clearInfluence) {
      influence.clearInfluence()
    }
    
    // Clear tracking
    influencedObjects.current.clear()
    originalStates.current.clear()
  }, [fragmentType, fragmentInfluences])

  return {
    applyInfluence,
    clearInfluence,
    getInfluencedObjects: () => Array.from(influencedObjects.current)
  }
}