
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
  
  // FPS player body - invisible capsule that camera follows
  return (
    <RigidBody
      ref={player.playerBodyRef}
      type="dynamic"
      position={[0, 2, 0]} // Start slightly higher
      mass={1}
      lockRotations={true}
      enabledRotations={[false, false, false]}
      colliders="capsule"
      friction={0.7}
      restitution={0.1}
      userData={{ isPlayer: true }}
      canSleep={false} // Keep physics active
    >
      <mesh visible={false}>
        <capsuleGeometry args={[0.4, 1.6]} />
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