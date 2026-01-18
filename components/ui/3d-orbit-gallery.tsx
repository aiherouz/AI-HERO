"use client"

import React, { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, useTexture } from "@react-three/drei"
import * as THREE from "three"

export function ParticleSphere() {
    const PARTICLE_COUNT = 400
    const PARTICLE_SIZE_MIN = 0.005
    const PARTICLE_SIZE_MAX = 0.010
    const SPHERE_RADIUS = 9
    const POSITION_RANDOMNESS = 4
    const ROTATION_SPEED_X = 0.0
    const ROTATION_SPEED_Y = 0.0005
    const PARTICLE_OPACITY = 0.6

    const IMAGE_COUNT = 24
    const IMAGE_SIZE = 2.0

    const groupRef = useRef<THREE.Group>(null)

    const textures = useTexture([
        "/3D_01.png",
        "/3D_02.png",
        "/3D_03.png",
        "/3D_04.png",
        "/3D_05.png",
        "/3D_06.png",
        "/3D_07.png",
        "/3D_08.png",
        "/3D_09.png",
        "/3D_10.png",
        "/3D_11.png",
        "/3D_12.png",
        "/3D_13.png",
        "/3D_14.png",
        "/3D_15.png",
        "/3D_16.png",
        "/3D_17.png",
        "/3D_18.png",
        "/3D_19.png",
        "/3D_20.png",
        "/3D_21.png",
        "/3D_22.png", 
        "/3D_23.png", 
        "/3D_24.png",                
    ])

    useMemo(() => {
        textures.forEach((texture) => {
            if (texture) {
                texture.wrapS = THREE.ClampToEdgeWrapping
                texture.wrapT = THREE.ClampToEdgeWrapping
                texture.flipY = false
            }
        })
    }, [textures])

    const particles = useMemo(() => {
        const result = []

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const phi = Math.acos(-1 + (2 * i) / PARTICLE_COUNT)
            const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi

            const radiusVariation = SPHERE_RADIUS + (Math.random() - 0.5) * POSITION_RANDOMNESS

            const x = radiusVariation * Math.cos(theta) * Math.sin(phi)
            const y = radiusVariation * Math.cos(phi)
            const z = radiusVariation * Math.sin(theta) * Math.sin(phi)

            result.push({
                position: [x, y, z] as [number, number, number],
                scale: Math.random() * (PARTICLE_SIZE_MAX - PARTICLE_SIZE_MIN) + PARTICLE_SIZE_MIN,
                color: new THREE.Color().setHSL(
                    Math.random() * 0.1 + 0.05,
                    0.8,
                    0.6 + Math.random() * 0.3,
                ),
                rotationSpeed: (Math.random() - 0.5) * 0.01,
            })
        }

        return result
    }, [PARTICLE_COUNT, SPHERE_RADIUS, POSITION_RANDOMNESS, PARTICLE_SIZE_MIN, PARTICLE_SIZE_MAX])

    const orbitingImages = useMemo(() => {
        const images = []

        for (let i = 0; i < IMAGE_COUNT; i++) {
            const angle = (i / IMAGE_COUNT) * Math.PI * 2
            const x = SPHERE_RADIUS * Math.cos(angle)
            const y = 0
            const z = SPHERE_RADIUS * Math.sin(angle)

            const position = new THREE.Vector3(x, y, z)
            const center = new THREE.Vector3(0, 0, 0)
            const outwardDirection = position.clone().sub(center).normalize()

            const euler = new THREE.Euler()
            const matrix = new THREE.Matrix4()
            matrix.lookAt(position, position.clone().add(outwardDirection), new THREE.Vector3(0, 1, 0))
            euler.setFromRotationMatrix(matrix)

            euler.z += Math.PI

            images.push({
                position: [x, y, z] as [number, number, number],
                rotation: [euler.x, euler.y, euler.z] as [number, number, number],
                textureIndex: i % textures.length,
                color: new THREE.Color().setHSL(Math.random(), 0.7, 0.6),
            })
        }

        return images
    }, [IMAGE_COUNT, SPHERE_RADIUS, textures.length])

    useFrame((_state) => {
        if (groupRef.current) {
            groupRef.current.rotation.y += ROTATION_SPEED_Y
            groupRef.current.rotation.x += ROTATION_SPEED_X
        }
    })

    return (
        <group ref={groupRef}>
            {particles.map((particle, index) => (
                <mesh key={index} position={particle.position} scale={particle.scale}>
                    <sphereGeometry args={[1, 8, 6]} />
                    <meshBasicMaterial color={particle.color} transparent opacity={PARTICLE_OPACITY} />
                </mesh>
            ))}

            {orbitingImages.map((image, index) => (
                <mesh key={`image-${index}`} position={image.position} rotation={image.rotation}>
                    <planeGeometry args={[IMAGE_SIZE, IMAGE_SIZE]} />
                    <meshBasicMaterial map={textures[image.textureIndex]} opacity={1} side={THREE.DoubleSide} />
                </mesh>
            ))}
        </group>
    )
}

export function OrbitGallery() {
    return (
        <div className="w-full h-[500px] md:h-[700px] bg-transparent relative">
            <Canvas camera={{ position: [-10, 1.5, 10], fov: 50 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <ParticleSphere />
                <OrbitControls enablePan={false} enableZoom={false} enableRotate={true} />
            </Canvas>
        </div>
    )
}
