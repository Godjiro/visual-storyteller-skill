---
name: visual-storyteller
description: |
  Generate a complete illustrated story with Pollinations: text narrative, AI-generated images for each scene, background music, and voice narration. Outputs a ready-to-share multimedia story package.
version: 1.0.0
author: pollinations-contributors
license: MIT
repository: https://github.com/pollinations/visual-storyteller-skill
keywords:
  - story
  - creative
  - image-generation
  - audio-generation
  - pollinations
  - multimedia
---

# Visual Storyteller

An agent skill that creates a complete multimedia story using Pollinations models:
- **Text** — narrative arc, characters, scenes
- **Images** — one illustration per scene (Flux Schnell)
- **Music** — background track matching the mood
- **Voice** — narration in a chosen voice

## When to use

- User wants a short story with illustrations
- User wants a bedtime story with narration
- User wants a creative writing exercise with multimedia output
- User asks "make me a story about X with pictures and music"

## Prerequisites

- Pollinations API key (or x402 prepaid key)
- `polli` CLI installed (`npm i -g @pollinations/cli` or use `npx`)

## Quick start

```bash
# 1. Install the skill (Agent Skills format)
npx skills add https://github.com/pollinations/visual-storyteller-skill --skill visual-storyteller --agent claude-code --global

# 2. Run the skill
Use visual-storyteller to create a 5-scene fantasy story about a robot discovering emotions, with illustrations, background music, and narration.
```

## Input parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `topic` | string | required | Story premise (e.g., "a robot discovering emotions") |
| `scenes` | integer | 5 | Number of scenes (3-8) |
| `style` | string | "fantasy" | Visual style: fantasy, sci-fi, watercolor, anime, photorealistic, storybook |
| `music_mood` | string | "ambient" | Music mood: ambient, cinematic, peaceful, mysterious, upbeat |
| `voice` | string | "alloy" | Narration voice (see `polli models --type audio --voices`) |
| `image_model` | string | "black-forest-labs/flux.1-schnell" | Image model to use |
| `music_duration` | integer | 30 | Music duration in seconds (10-120) |
| `output_dir` | string | "./story-output" | Where to save the story package |

## Output

The skill creates a `story-output/` folder with:

```
story-output/
├── story.json          # Complete story data (text, prompts, metadata)
├── story.md            # Human-readable markdown version
├── scenes/
│   ├── scene-01.png
│   ├── scene-02.png
│   └── ...
├── audio/
│   ├── narration.mp3
│   └── background-music.mp3
└── combined/
    └── story-with-music.mp4  # (optional, if ffmpeg available)
```

## Example usage

```bash
# Via polli CLI (single command)
polli gen text --model nvidia/nemotron-3-ultra --system "You are a creative story writer..." --prompt "Write a 5-scene fantasy story about a robot discovering emotions. For each scene provide: 1) narrative text, 2) image prompt for Flux, 3) music mood tag." --output story.json

# Then generate images
polli gen image --model black-forest-labs/flux.1-schnell --prompt "Scene 1: ..." --output story-output/scenes/scene-01.png
# ... repeat for each scene

# Generate music
polli gen audio --model elevenlabs/music --prompt "Ambient fantasy background music, 30 seconds" --output story-output/audio/background-music.mp3

# Generate narration
polli gen audio --model elevenlabs/tts --voice alloy --text "$(cat story-output/story.md)" --output story-output/audio/narration.mp3
```

## How it works (agent workflow)

1. **Plan** — Call `generateText` with a story-planning prompt to get structured scene breakdown
2. **Illustrate** — For each scene, call `generateImage` with the scene's image prompt
3. **Score** — Call `generateAudio` for background music matching the mood
4. **Narrate** — Call `generateAudio` (TTS) for voice narration of the full story
5. **Package** — Assemble all assets into the output folder with `story.json` manifest

## Pollinations models used

| Task | Model (default) | Capability |
|------|-----------------|------------|
| Story planning | `nvidia/nemotron-3-ultra` | Long-form reasoning, structured output |
| Images | `black-forest-labs/flux.1-schnell` | Fast, high-quality illustrations |
| Music | `elevenlabs/music` or `ttm/music` | Background tracks |
| Narration | `elevenlabs/tts` (voices: alloy, echo, fable, onyx, nova, shimmer) | Voice synthesis |

## Cost estimate (Quest balance)

- Text planning: ~0.001 pollen
- 5 images @ 0.002 each: ~0.01 pollen
- Music (30s): ~0.005 pollen
- Narration (~500 words): ~0.003 pollen
- **Total: ~0.02 pollen** (well within free Quest balance)

## Customization

Override any model by passing the model ID. For example, use `google/gemini-4-neon` for story planning if you need 1M context, or `flux.1-dev` for higher quality images.

## Attribution

Stories generated with this skill should credit Pollinations. The skill includes the "Made with Pollinations" badge in the output README.

## License

MIT — free to use, modify, and distribute.