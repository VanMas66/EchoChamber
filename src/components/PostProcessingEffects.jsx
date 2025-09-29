import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Noise, Vignette, Bloom, ChromaticAberration, Glitch, SSAO } from '@react-three/drei'
import { BlendFunction } from 'postprocessing'

export default function PostProcessingEffects({ echoGazeActive = false, traumaIntensity = 0 }) {
  const noiseRef = useRef()
  const chromaticRef = useRef()
  const glitchRef = useRef()
  const vignetteRef = useRef()
  
  // Trauma-core visual distortion
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const baseTrauma = 0.1 + traumaIntensity * 0.4
    const echoMultiplier = echoGazeActive ? 2.0 : 1.0
    
    // Dynamic noise intensity
    if (noiseRef.current) {
      noiseRef.current.blendMode = BlendFunction.OVERLAY
      noiseRef.current.intensity = (baseTrauma + Math.sin(time * 8) * 0.1) * echoMultiplier
    }

    // Chromatic aberration for psychological distress
    if (chromaticRef.current) {
      const aberrationIntensity = (baseTrauma * 0.5 + Math.sin(time * 15) * 0.1) * echoMultiplier
      chromaticRef.current.offset.set(aberrationIntensity, aberrationIntensity * 0.7)
    }

    // Glitch effects during high trauma
    if (glitchRef.current) {
      const shouldGlitch = traumaIntensity > 0.3 || echoGazeActive
      const glitchIntensity = shouldGlitch ? 
        0.1 + Math.sin(time * 25) * 0.05 + Math.random() * 0.02 : 0
      
      glitchRef.current.strength = glitchIntensity
      glitchRef.current.perturbationMap = null // Random glitches
    }

    // Vignette for claustrophobia
    if (vignetteRef.current) {
      const vignetteIntensity = 0.3 + baseTrauma * 0.4 + 
        (echoGazeActive ? 0.3 : 0)
      vignetteRef.current.darkness = vignetteIntensity
    }
  })

  return (
    <EffectComposer>
      {/* Screen Space Ambient Occlusion for depth */}
      <SSAO 
        samples={16}
        radius={0.1}
        intensity={50}
        bias={0.025}
        fade={0.01}
        color="#000000"
      />

      {/* Film grain noise */}
      <Noise
        ref={noiseRef}
        premultiply={false}
        blendFunction={BlendFunction.OVERLAY}
        intensity={0.15}
      />

      {/* Chromatic aberration for psychological distortion */}
      <ChromaticAberration
        ref={chromaticRef}
        blendFunction={BlendFunction.NORMAL}
        offset={[0.001, 0.0007]}
      />

      {/* Bloom for ethereal glow effects */}
      <Bloom
        blendFunction={BlendFunction.SCREEN}
        intensity={0.4}
        width={300}
        height={300}
        kernelSize={5}
        luminanceThreshold={0.15}
        luminanceSmoothing={0.025}
      />

      {/* Glitch effect for trauma moments */}
      <Glitch
        ref={glitchRef}
        delay={[1.5, 3.5]}
        duration={[0.6, 1.0]}
        strength={[0.3, 1.0]}
        mode={0} // Sporadic glitches
        active={false}
        ratio={0.85}
      />

      {/* Vignette for psychological pressure */}
      <Vignette
        ref={vignetteRef}
        offset={0.1}
        darkness={0.4}
        eskil={false}
        blendFunction={BlendFunction.NORMAL}
      />

      {/* Custom trauma-core shader effects could be added here */}
      <CustomTraumaEffect echoGazeActive={echoGazeActive} />
    </EffectComposer>
  )
}

// Custom effect for additional trauma-core aesthetics
function CustomTraumaEffect({ echoGazeActive }) {
  
  // Custom shader material for additional effects
  const traumaShader = {
    uniforms: {
      tDiffuse: { value: null },
      time: { value: 0 },
      echoGaze: { value: echoGazeActive },
      traumaIntensity: { value: 0.1 },
      resolution: { value: [window.innerWidth, window.innerHeight] }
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
      uniform float time;
      uniform bool echoGaze;
      uniform float traumaIntensity;
      uniform vec2 resolution;
      varying vec2 vUv;

      // VHS scanlines
      float scanlines(vec2 uv) {
        return sin(uv.y * resolution.y * 0.7) * 0.04;
      }

      // CRT curvature simulation
      vec2 curve(vec2 uv) {
        uv = (uv - 0.5) * 2.0;
        uv *= 1.1;
        uv.x *= 1.0 + pow((abs(uv.y) / 5.0), 2.0);
        uv.y *= 1.0 + pow((abs(uv.x) / 4.0), 2.0);
        uv = (uv / 2.0) + 0.5;
        return uv;
      }

      // Memory distortion
      vec3 memoryDistortion(vec3 color, vec2 uv) {
        float distortion = sin(time * 3.0 + uv.x * 10.0) * 0.01;
        distortion += sin(time * 7.0 + uv.y * 8.0) * 0.008;
        
        vec2 distortedUV = uv + distortion * traumaIntensity;
        return texture2D(tDiffuse, distortedUV).rgb;
      }

      void main() {
        vec2 uv = vUv;
        
        // Apply CRT curvature if in echo gaze mode
        if (echoGaze) {
          uv = curve(uv);
        }
        
        // Get base color with potential memory distortion
        vec3 color = memoryDistortion(texture2D(tDiffuse, uv).rgb, uv);
        
        // Add VHS scanlines
        color += scanlines(uv) * 0.8;
        
        // Color grading for trauma-core aesthetic
        color.r *= 1.1; // Slight red tint
        color.g *= 0.95; // Reduce green
        color.b *= 1.05; // Slight blue tint
        
        // Desaturation for psychological effect
        float gray = dot(color, vec3(0.299, 0.587, 0.114));
        color = mix(color, vec3(gray), 0.3 + traumaIntensity * 0.4);
        
        // Echo gaze additional effects
        if (echoGaze) {
          // Invert colors occasionally
          float invert = step(0.98, sin(time * 50.0));
          color = mix(color, 1.0 - color, invert * 0.3);
          
          // Add static noise
          float noise = fract(sin(dot(uv + time, vec2(12.9898, 78.233))) * 43758.5453);
          color += noise * 0.1;
        }
        
        // Vignette edge darkening
        float vignette = distance(uv, vec2(0.5));
        vignette = smoothstep(0.8, 1.2, vignette);
        color *= 1.0 - vignette * 0.5;
        
        gl_FragColor = vec4(color, 1.0);
      }
    `
  }

  useFrame((state) => {
    if (traumaShader.uniforms) {
      traumaShader.uniforms.time.value = state.clock.elapsedTime
      traumaShader.uniforms.echoGaze.value = echoGazeActive
    }
  })

  // This would require implementing a custom post-processing pass
  // For now, return null as the main effects are handled above
  return null
}