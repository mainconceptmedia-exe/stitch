# Main Concept Media: "LUCID"

Production Bible & User Manual v0.12

---

## 1. The Hero: Angelo Franklin (Identity DNA)
To maintain "Character Consistency" across different scenes, these descriptors must be present in every prompt.

- **Core Visuals**: Shoulder-length dreadlocks; the first 6–8 inches are dyed Bronze (Hex: #CD7F32).
- **Style Profile**: Urban streetwear, tech-wear accents, reflective materials.
- **Key Prompt Fragment**: 
  > "Cinematic portrait of Angelo, shoulder-length dreadlocks with 6-8 inches of bronze-dyed tips, high-detail hair texture, realistic skin pores, expressive eyes."

---

## 2. The Lens Library (Optical Physics)
These presets in your Shot Designer dictate the "compression" and "depth" of your frame.

| Lens | Three.js FOV | AI Prompt Keyword | Best Use Case |
| :--- | :--- | :--- | :--- |
| **14mm Ultra-Wide** | 90° | Expansive, Fish-eye, Distorted | Establishing Providence architecture. |
| **35mm Cinematic** | 50° | Naturalistic, Documentary | Mid-shots of Angelo walking. |
| **50mm (Nifty Fifty)** | 35° | Ultra-sharp, Shallow DOF | Intimate studio shots; MPC close-ups. |
| **85mm Portrait** | 24° | Extreme Bokeh, Compressed | Emotional close-ups; bronze hair detail. |

---

## 3. The Lighting Console (Color Science)
The "Mood" of the scene is defined by these Kelvin temperatures and contrast ratios.

- **Mode: Neon Noir**
  - **Visual**: Purple/Cyan dual-tone rim lighting.
  - **Prompt**: "Volumetric neon haze, 80s synthwave palette, deep shadows, teal and magenta rim light."
- **Mode: Golden Hour**
  - **Visual**: 3200k Amber key light at a 45° angle.
  - **Prompt**: "Warm late-afternoon sun, long cinematic shadows, soft golden glow, 3200k color temperature."
- **Mode: V's Rebellion**
  - **Visual**: High-contrast Chiaroscuro.
  - **Prompt**: "Flickering candlelight, Rembrandt lighting, heavy blacks, dramatic orange key light, revolutionary atmosphere."

---

## 4. Camera Motion (The Sequencer)
When using the GSAP-powered Sequencer, these are the "Signature Moves" for the music video.

- **The "Dolly In"**: Moving from 35mm Wide to 85mm Tight. Increases tension as the beat builds.
- **The "Providence Pan"**: A slow horizontal sweep across the brick buildings while Angelo stays center-frame.
- **The "MPC Tilt"**: Tilting the camera down from Angelo's face to his hands on the pads.

---

## 5. New: The Presentation Engine & Storyboard View
LUCID now supports high-fidelity playback and linear story-review.

### **Storyboard Mode (The PowerPoint View)**
The **Storyboard tab** assembles all your rendered shots into a linear "deck." 
- **Auto-Assembly**: If a scene has a timeline order, it uses that. Otherwise, it pulls from the Scene Gallery.
- **Director's Notes**: Notes added during rendering appear as descriptions on each card.
- **Linear Review**: Use this to check continuity and shot flow before hitting "Play."

### **Presentation Mode (Zero-UI Playback)**
Click **"Play Storyboard"** to enter the immersive Presentation Engine.
- **Crossfade Transitions**: 0.6s cinematic fades between shots.
- **Subtitles**: Director's Notes displayed as cinematic subtitles at the bottom.
- **Progress Tracking**: A thin bar shows time remaining on the current shot.
- **Controls**:
  - `Space` / `Click`: Pause or Resume playback.
  - `←` / `→` Keys: Manually skip forward/backward.
  - `Esc`: Exit playback and return to the editor.

---

## 6. Theming & Customization
Configure your workspace in **Master Settings** (Production Tab).

| Theme | Vibe | Accent |
| :--- | :--- | :--- |
| **Dark (Default)** | Professional Obsidian | Cyan 500 |
| **Light** | Clean Canvas | Teal 600 |
| **Nordic** | Deep Slate / Cool blue | Blue 400 |
| **The Lair** | Warm Amber / Underground | Amber 500 |
| **Neon Session** | High-energy / Synthwave | Fuchsia 500 |

---

## 7. Global Hotkeys (Power User Manual)
| Key | Action |
| :--- | :--- |
| **R** | **Execute Shot** (Capture 3D stage and Render AI panel) |
| **F** | **Toggle Focus Mode** (Hides Sidebar/Tray for max canvas) |
| **S** | **Force Sync** (Saves current state to local storage) |
| **SPACE** | **Pause/Resume** (In Presentation Mode) |
| **ESC** | **Exit** (In Presentation Mode or Modals) |

---

## 8. Production Workflow (The "LUCID" Loop)
1. **Scripting**: Write the bars/actions in Script Mode.
2. **Bridging**: Use the Camera Icon to teleport a line to the Storyboard.
3. **Blocking**: Set your Start/End Keyframes and Lens in the Shot Designer.
4. **Lighting**: Select the mode (e.g., Neon Noir for the studio).
5. **Rendering**: Hit **'R'** to generate the cinematic frame.
6. **Playback**: Review your final sequence in the **Storyboard Mode**.

---

## 9. Technical Dependency (Agent Memory)
- **Model**: Gemini 3.1 Flash Image (Nano Banana 2).
- **Core Stack**: Next.js, Three.js, R3F, Zustand, GSAP, Tailwind CSS v4.
- **Storage**: localStorage (lucid_gallery, lucid_scenes, lucid_identities, lucid_settings).
