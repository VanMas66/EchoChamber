
import { KeyboardControls } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { usePlayer } from '../hooks/usePlayer'

const KEYBOARD_MAP = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'echoGaze', keys: ['ShiftLeft', 'ShiftRight'] },
  { name: 'interact', keys: ['KeyE'] }
]

function Player() {
  const player = usePlayer()
  
  // The player body is invisible - camera follows it using RigidBody component
  return (
    <RigidBody
      ref={player.playerBodyRef}
      type="dynamic"
      position={[0, 1.6, 0]}
      mass={1}
      lockRotations
      enabledRotations={[false, false, false]}
      colliders="capsule"
      friction={0.5}
      userData={{ isPlayer: true }}
    >
      <mesh visible={false}>
        <capsuleGeometry args={[0.3, 0.5]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </RigidBody>
  )
}

export default function PlayerController() {
  return (
    <KeyboardControls map={KEYBOARD_MAP}>
      <Player />
    </KeyboardControls>
  )
}