// https://cydstumpel.nl/

import * as THREE from 'three'
import { useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Image, Environment, ScrollControls, useScroll, useTexture } from '@react-three/drei'
import { easing } from 'maath'
import './util'
import { Overlay } from './Overlay'

export const App = () => {
  const trackedPositions = useRef({})

  const products = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    id: i,
    name: `Vibe Product ${i + 1}`,
    description: `Experience the future of shopping with item #${i + 1}. Premium quality.`,
    price: `$${(Math.random() * 100 + 50).toFixed(2)}`,
    image: <img src={`/img${Math.floor(i % 10) + 1}_.jpg`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '0.5rem' }} />
  })), [])

  return (
    <>
      <Canvas camera={{ position: [0, 0, 100], fov: 15 }}>
        <fog attach="fog" args={['#a79', 8.5, 12]} />
        <ScrollControls pages={4} infinite>
          <Rig rotation={[0, 0, 0.15]}>
            <Carousel trackedPositions={trackedPositions} />
          </Rig>
          <Banner position={[0, -0.15, 0]} />
        </ScrollControls>
        <Environment preset="dawn" background blur={0.5} />
      </Canvas>
      <Overlay products={products} trackedPositions={trackedPositions} />
    </>
  )
}

function Rig(props) {
  const ref = useRef()
  // const scroll = useScroll()
  const lastX = useRef(0)
  const targetRotation = useRef(0)

  useFrame((state, delta) => {
    // Calculate horizontal mouse velocity
    const velocity = Math.abs(state.pointer.x - lastX.current) / delta

    // Update previous position for next frame
    lastX.current = state.pointer.x

    // Threshold for decoupling (adjust as needed)
    // If moving slow (velocity < 10), update the target rotation
    if (velocity < 10) {
      targetRotation.current = state.pointer.x * (Math.PI * 2)
    }

    // Always damp towards the current target (which might be stale if moving fast)
    easing.damp(ref.current.rotation, 'y', targetRotation.current, 0.2, delta)

    state.events.update() // Raycasts every frame rather than on pointer-move
    easing.damp3(state.camera.position, [-state.pointer.x * 2, state.pointer.y + 1.5, 10], 0.3, delta) // Move camera
    state.camera.lookAt(0, 0, 0) // Look at center
  })
  return <group ref={ref} {...props} />
}

function Carousel({ radius = 1.4, count = 8, trackedPositions }) {
  return Array.from({ length: count }, (_, i) => (
    <Card
      key={i}
      index={i}
      trackedPositions={trackedPositions}
      url={`/img${Math.floor(i % 10) + 1}_.jpg`}
      position={[Math.sin((i / count) * Math.PI * 2) * radius, 0, Math.cos((i / count) * Math.PI * 2) * radius]}
      rotation={[0, Math.PI + (i / count) * Math.PI * 2, 0]}
    />
  ))
}

function Card({ url, index, trackedPositions, ...props }) {
  const ref = useRef()
  const [hovered, hover] = useState(false)
  const pointerOver = (e) => (e.stopPropagation(), hover(true))
  const pointerOut = () => hover(false)

  useFrame((state, delta) => {
    easing.damp3(ref.current.scale, hovered ? 1.15 : 1, 0.1, delta)
    easing.damp(ref.current.material, 'radius', hovered ? 0.25 : 0.1, 0.2, delta)
    easing.damp(ref.current.material, 'zoom', hovered ? 1 : 1.5, 0.2, delta)

    // Tracking for Overlay
    if (trackedPositions && ref.current) {
      const worldPos = new THREE.Vector3()
      ref.current.getWorldPosition(worldPos)
      const screenPos = worldPos.clone().project(state.camera)

      const x = (screenPos.x * 0.5 + 0.5) * state.size.width
      const y = (-(screenPos.y * 0.5) + 0.5) * state.size.height

      // Simple visibility heuristic:
      // z < 1 means it's in front of the camera (in NDC)
      // We also check if it's within the horizontal bounds of the screen roughly
      const isVisible = screenPos.z < 1 && screenPos.z > -1 && Math.abs(screenPos.x) < 1.1 && Math.abs(screenPos.y) < 1.1

      trackedPositions.current[index] = { x, y, visible: isVisible }
    }
  })

  return (
    <Image ref={ref} url={url} transparent side={THREE.DoubleSide} onPointerOver={pointerOver} onPointerOut={pointerOut} {...props}>
      <bentPlaneGeometry args={[0.1, 1, 1, 20, 20]} />
    </Image>
  )
}

function Banner(props) {
  const ref = useRef()
  const texture = useTexture('/work_.png')
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  const scroll = useScroll()
  useFrame((state, delta) => {
    ref.current.material.time.value += Math.abs(scroll.delta) * 4
    ref.current.material.map.offset.x += delta / 2
  })
  return (
    <mesh ref={ref} {...props}>
      <cylinderGeometry args={[1.6, 1.6, 0.14, 128, 16, true]} />
      <meshSineMaterial map={texture} map-anisotropy={16} map-repeat={[30, 1]} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  )
}
