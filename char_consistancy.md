# 1. The Character Consistency Engine (The "Reference Seed")

To ensure your lead character in The Conscripted Vanguard looks the same in a Close-Up as they do in a Wide Shot, the system uses a Triple-Lock Method:

    The DNA Seed (Fixed Seed): Every character is assigned a unique numerical "Seed" (e.g., Seed: 88291). This forces the AI's random noise generator to start from the same "base" every time.

    The Identity Prompt (SKS Token): We use a unique identifier tag, like VanguardHero_Male. The AI is told: "Whenever you see VanguardHero_Male, use the shoulder-length dreadlocks and bronze dye."

    IP-Adapter / FaceID: The system "injects" a reference photo of your character into the generation process. It acts like a digital mask that the AI must follow, regardless of the camera angle.