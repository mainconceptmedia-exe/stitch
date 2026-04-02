# Law 02: The Global Identity & Continuity System (GICS)

## 1. The Identity Seed (Character DNA)

- **Definition:** Every character created in "Character Mode" is assigned a 10-digit `Identity_Seed`.
- **Constraint:** This seed must be injected into every image generation prompt for that specific character.
- **Visual Anchor:** The system must generate a 360-degree "Reference Sheet" (Front, Side, Back, 45-degree) for the character to serve as the ground truth for the AI's IP-Adapter.

## 2. Wardrobe & Prop Persistence

- **State Tracking:** The system logs a "Wardrobe State" per Scene. (e.g., Scene 04: Hero is wearing 'Damaged Leather Jacket').
- **Rule:** If a character's wardrobe is changed in one panel, the system must prompt: "Apply wardrobe change to all subsequent panels in this scene?"
- **Damage Continuity:** If a "Blood" or "Dirt" overlay is applied in Panel 10, it must persist in all panels until a "Clean/Heal" event is logged in the script.

## 3. Environment Memory (The Digital Set)

- **Spatial Anchors:** The 3D coordinates from "Scene Builder Mode" act as a "Layout Guide."
- **Rule:** The AI must prioritize the 3D blocking over creative "hallucinations." If a red chair is placed at (x:10, y:2), it must appear in every shot covering that area of the room.

## 4. The "Living Memory" Search

- **Indexing:** Every line of dialogue, prop name, and character emotion is searchable.
- **Rule:** Searching "Hero Angry" must filter the storyboard to only show panels where the "Identity Seed" is paired with the "Anger" facial expression tag.
