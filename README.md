# Visual Storyteller — Pollinations Agent Skill

[![Made with Pollinations](https://pollinations.ai/badge-made-with.svg)](https://pollinations.ai)

Generate a complete illustrated story with Pollinations: text narrative, AI-generated images for each scene, background music, and voice narration. Outputs a ready-to-share multimedia story package.

## Install

```bash
# As an Agent Skill (Claude Code, Codex, Cursor, OpenCode)
npx skills add https://github.com/pollinations/visual-storyteller-skill --skill visual-storyteller --agent claude-code --global

# Or as a CLI tool
npm install -g @pollinations/visual-storyteller-skill
```

## Quick Start

```bash
# 1. Set your Pollinations API key
export POLLINATIONS_API_KEY=sk_...

# 2. Run the storyteller
visual-storyteller --topic "a robot discovering emotions" --scenes 5 --style fantasy --music_mood ambient --voice alloy
```

Output in `./story-output/`:
```
story-output/
├── story.json          # Complete structured data
├── story.md            # Human-readable markdown
├── scenes/
│   ├── scene-01.png
│   └── ...
├── audio/
│   ├── narration.mp3
│   └── background-music.mp3
```

## Parameters

| Flag | Default | Description |
|------|---------|-------------|
| `--topic` | *required* | Story premise |
| `--scenes` | 5 | Number of scenes (3-8) |
| `--style` | fantasy | fantasy, sci-fi, watercolor, anime, photorealistic, storybook |
| `--music_mood` | ambient | ambient, cinematic, peaceful, mysterious, upbeat |
| `--voice` | alloy | TTS voice (alloy, echo, fable, onyx, nova, shimmer) |
| `--image_model` | flux.1-schnell | Image model |
| `--music_duration` | 30 | Music length in seconds |
| `--output_dir` | ./story-output | Output folder |

## How it works

1. **Plans** the story with `nvidia/nemotron-3-ultra` (structured JSON)
2. **Illustrates** each scene with `black-forest-labs/flux.1-schnell`
3. **Scores** background music with `elevenlabs/music`
4. **Narrates** the full story with `elevenlabs/tts`
5. **Packages** everything into a shareable folder

## Cost (Quest balance)

~0.02 🌻 pollen per 5-scene story (text + 5 images + music + narration)

## License

MIT — free to use, modify, and distribute.

## Quest

This skill was built for Pollinations community quest [#20020](https://github.com/pollinations/pollinations/issues/20020) — "An agent skill that makes something creative with Pollinations".