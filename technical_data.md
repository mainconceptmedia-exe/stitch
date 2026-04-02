# ATLAS Technical Shot Data REFERENCE

This document serves as the ground truth for the ATLAS Selection Engine, defining the emotional, physical, and technical parameters for every cinematic archetype.

## 1. Shot Size (The "Scale" Filter)
*Controls the emotional distance between the audience and the subject.*

| Shot Type | ID | Lens (mm) | Focus / Depth | Narrative Intent |
| :--- | :--- | :--- | :--- | :--- |
| **Extreme Wide Shot (EWS)** | SZ-EWS | 14mm–18mm | Infinite | Establishing scale/isolation in the environment. |
| **Wide Shot (WS) / Long Shot** | SZ-WS | 24mm | Deep | Showing the character in their environment. |
| **Full Shot (FS)** | SZ-FS | 35mm | Medium | Action, movement, and body language (head to toe). |
| **Medium Wide Shot (MWS)** | SZ-MWS | 35mm | Medium | Frames the subject from the knees up. |
| **Cowboy Shot (CS)** | SZ-CS | 35mm | Medium | Power dynamic; "Hero" stance (mid-thigh up). |
| **Medium Shot (MS)** | SZ-MS | 50mm | Natural | Standard dialogue; neutral storytelling (waist up). |
| **Medium Close Up (MCU)** | SZ-MCU | 50mm | Shallow | Focus on facial performance + shoulders (chest up). |
| **Close Up (CU)** | SZ-CU | 85mm | Very Shallow | Intimate emotion; blurred background (face only). |
| **Extreme Close Up (ECU)** | SZ-ECU | 100mm (Macro) | Extreme Blur | Detail focus (eyes, objects, textures). |
| **Establishing Shot** | SZ-EST | 14mm-24mm | Deep | Set the geography/location at start of scene. |

---

## 2. Shot Framing (The "Relationship" Filter)
*Controls how many subjects are in the scene and how they interact.*

- **Single Shot**: Features one character.
- **Clean Single**: Just the character, no obstructions.
- **Dirty Single**: Includes a sliver of another character or object in the foreground.
- **Two Shot (2-Shot)**: Two characters in the frame (common for shared chemistry/tension).
- **Three Shot (3-Shot)**: Three characters (common for groups/adventure).
- **Over-the-Shoulder (OTS)**: Looking at one character over the shoulder of another.
- **Point-of-View (POV)**: Shows exactly what the character is seeing.
- **Insert Shot**: A close-up of a specific prop or detail (e.g., a phone screen).

---

## 3. Camera Angles (The "Power" Filter)
*Controls the audience’s perspective and the subject's perceived status.*

| Angle Type | ID | Height (rel.) | Tilt (deg) | Three.js Logic |
| :--- | :--- | :--- | :--- | :--- |
| **Eye Level** | AN-EYE | 1.6m | 0° | Standard POV; neutral perspective. |
| **Low Angle** | AN-LOW | 0.5m | +25° | Looking up; makes subject look powerful/heroic. |
| **High Angle** | AN-HIGH | 2.5m | -30° | Looking down; conveys vulnerability/weakness. |
| **Dutch Angle (Canted)** | AN-DUTCH | 1.6m | Roll: 15° | Tilted horizon; creates unease or madness. |
| **Bird's Eye View** | AN-BIRD | 5.0m | -90° | Directly overhead; map-like/God's perspective. |
| **Worm's Eye View** | AN-WORM | 0.1m | +80° | Directly underneath looking up; extreme scale. |

---

## 4. Camera Movement (The "Energy" Filter)
*Controls the rhythm and "life" of the shot. Maps directly to FPV previews.*

| Movement Type | ID | Speed (sec) | Path / Logic | Directional Intent |
| :--- | :--- | :--- | :--- | :--- |
| **Pan** | MV-PAN | 3.0s | Fixed Pos / Rotate Y-axis | Scanning the environment horizontally. |
| **Tilt** | MV-TILT | 3.0s | Fixed Pos / Rotate X-axis | Revealing height/verticality. |
| **Dolly In** | MV-DOLLY-IN | 4.0s | Move Z (-5.0m) | Increasing intimacy/tension towards subject. |
| **Dolly Out** | MV-DOLLY-OUT | 4.0s | Move Z (+5.0m) | Releasing tension/revealing environment. |
| **Truck L/R** | MV-TRUCK | 4.0s | Move X (+/- 5.0m) | Following side-scrolling action physically. |
| **Pedestal** | MV-PED | 3.5s | Move Y (+/- 3.0m) | Elevator reveal; smooth vertical translation. |
| **Zoom** | MV-ZOOM | 3.0s | Focal Length Shift | Focal change without physical cam move. |
| **Tracking Shot** | MV-TRACKING | 4.0s | Follow Subject | Complex following of moving action. |
| **Arc Shot** | MV-ARC | 5.0s | 180° Orbit around Target | Epic/Heroic reveal of a subject in 3D. |
| **Whip Pan** | MV-WHIP | 0.4s | Fast Rotate Y + Blur | High-energy transition / kinetic snap. |

---

## 5. Advanced & Mechanism Shots (The "Style" Filter)
*Complex cinematic techniques for high production value.*

| Technique | ID | Physics Logic | Visual Result |
| :--- | :--- | :--- | :--- |
| **Dolly Zoom (Vertigo)** | AV-VERTIGO | Move Z-In + FOV-Out | Background warps/stretches; subject stays same. |
| **Crane / Jib Shot** | AV-CRANE | Move Y + Move Z (Arc) | Sweeping, high-production-value aerial feel. |
| **Handheld** | AV-SHAKE | Perlin Noise on Rot | Gritty, realistic, "You are there" document vibe. |
| **Steadicam** | AV-STEADI | Smooth dampening | "Floating" following of characters through space. |
| **Rack Focus** | AV-RACK | DOF transition (A to B) | Shifting audience attention between planes. |

---

## Strategic Implementation for Atlas

### Filter Category Structure
| Category | Sub-Filters (The "Shot List") |
| :--- | :--- |
| **Shot Size** | EWS, WS, FS, MWS, CS, MS, MCU, CU, ECU |
| **Framing** | Single, Clean, Dirty, 2-Shot, 3-Shot, OTS, POV, Insert |
| **Angle** | Eye Level, Low, High, Dutch, Bird's Eye, Worm's Eye |
| **Movement** | Pan, Tilt, Dolly, Truck, Pedestal, Zoom, Tracking, Arc |
| **Advanced** | Dolly Zoom, Whip Pan, Crane, Handheld, Rack Focus |

### The Atlas Workflow
1. **Assign IDs**: Every archetype has a unique ID (e.g., `SZ-MCU`, `MV-DOLLY`).
2. **Link Images**: Individual sketch images are mapped to these names.
3. **Bake Presets**: Movement shots (Section 4) are linked to Three.js/GSAP logic for real-time FPV previews.
