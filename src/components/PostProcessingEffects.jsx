import { useRef, useMemo } from 'react'
import { useFrame, extend, useThree } from '@react-three/fiber'
import { Effects } from '@react-three/drei'
import { UnrealBloomPass } from 'three-stdlib'
import * as THREE from 'three'

// Extend R3F to include the passes
extend({ UnrealBloomPass })

export default function PostProcessingEffects({ echoGazeActive = false, traumaIntensity = 0 }) {
  const effectsRef = useRef()
  const { size, scene, camera } = useThree()
  
  // Create bloom pass
  const bloomPass = useMemo(() => {
    return new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.4, // intensity
      0.9, // radius  
      0.85 // threshold
    )
  }, [size])

  // Trauma-core visual distortion using fog and scene properties
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const baseTrauma = 0.1 + traumaIntensity * 0.4
    const echoMultiplier = echoGazeActive ? 2.0 : 1.0
    
    // Modify bloom intensity based on trauma
    if (bloomPass) {
      bloomPass.strength = 0.4 + (baseTrauma * 0.6 * echoMultiplier)
      bloomPass.radius = 0.9 + Math.sin(time * 2) * 0.1 * echoMultiplier
    }

    // Camera shake for psychological distress during echo gaze
    if (echoGazeActive && camera) {
      const shakeIntensity = 0.02
      const shake = {
        x: (Math.random() - 0.5) * shakeIntensity,
        y: (Math.random() - 0.5) * shakeIntensity,
        z: (Math.random() - 0.5) * shakeIntensity
      }
      
      camera.position.x += shake.x
      camera.position.y += shake.y  
      camera.position.z += shake.z
    }

    // Scene fog for psychological atmosphere
    if (scene && scene.fog) {
      const fogIntensity = echoGazeActive ? 5 : 15
      scene.fog.near = 1
      scene.fog.far = fogIntensity
    }
  })

  return (
    <Effects
      ref={effectsRef}
      disableGamma={false}
      disableRenderPass={false}
    >
      {/* Bloom effect for ethereal glow */}
      <primitive object={bloomPass} attach="pass" />
      
      {/* Basic antialiasing */}
      <shaderPass
        attachArray="passes"
        args={[{
          uniforms: {
            tDiffuse: { value: null },
            resolution: { value: new THREE.Vector2(size.width, size.height) },
            time: { value: 0 },
            traumaIntensity: { value: traumaIntensity },
            echoGaze: { value: echoGazeActive }
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform vec2 resolution;
            uniform float time;
            uniform float traumaIntensity;
            uniform bool echoGaze;
            varying vec2 vUv;

            // Simple film grain
            float random(vec2 co) {
              return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
            }

            void main() {
              vec2 uv = vUv;
              vec3 color = texture2D(tDiffuse, uv).rgb;
              
              // Add film grain
              float grain = random(uv + time) * 0.1 * (0.5 + traumaIntensity);
              color += grain;
              
              // Desaturate for psychological effect
              float gray = dot(color, vec3(0.299, 0.587, 0.114));
              color = mix(color, vec3(gray), 0.2 + traumaIntensity * 0.3);
              
              // Vignette effect
              float vignette = distance(uv, vec2(0.5));
              vignette = 1.0 - smoothstep(0.3, 1.2, vignette);
              color *= 0.3 + vignette * 0.7;
              
              // Echo gaze distortion
              if (echoGaze) {
                // Chromatic aberration simulation
                float aberration = 0.005;
                color.r = texture2D(tDiffuse, uv + vec2(aberration, 0)).r;
                color.g = texture2D(tDiffuse, uv).g;
                color.b = texture2D(tDiffuse, uv - vec2(aberration, 0)).b;
                
                // Additional noise
                color += random(uv + time * 10.0) * 0.1;
              }
              
              gl_FragColor = vec4(color, 1.0);
            }
          `
        }]}
      />
    </Effects>
  )
}

