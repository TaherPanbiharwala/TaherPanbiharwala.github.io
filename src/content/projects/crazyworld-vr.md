---
title: CrazyWorld VR
kicker: Picasso-inspired VR character in Unity
summary: A Unity VR scene with a character inspired by Picasso's distorted figures. Its asymmetric body is modelled in Blender and walks with a limp, and inverse kinematics makes the head and hands follow the headset and controllers.
date: Jul 2024
sortDate: 2024-07-20
context: VR summer school at UTC, Compiègne · Unity and C#
order: 6
cluster: xr
glyph: ik
skills: [csharp, unity, xr-toolkit, blender]
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/CrazyWorld-VR', icon: 'si:github' }
  - { label: UTC summer school, href: '/experience/utc', icon: 'school' }
---

## The idea

Picasso's portraits pull faces and bodies out of proportion. This project brings that style into virtual reality: the character has an asymmetric limb, modelled in Blender, and walks with a limp.

## How it works

- **The scene.** A ground plane with several kinds of trees for a forest, a skybox, and a mirror in the middle so you can see your avatar.
- **Inverse kinematics.** The avatar's head and hands follow the headset and controllers.
- **The limp.** A cosine function shifts the camera position after each step.
- **Speed.** You can walk slowly or quickly.

Everything is built in Unity, with C# scripts for the movement.

I built this at the [UTC VR summer school](/experience/utc) in Compiègne, France, in July 2024.
