#!/usr/bin/env node
import { Pollinations } from "@pollinations/sdk";
import { z } from "zod";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const argsSchema = z.object({
    topic: z.string().min(1).describe("Story premise"),
    scenes: z.number().int().min(3).max(8).default(5).describe("Number of scenes"),
    style: z.enum(["fantasy", "sci-fi", "watercolor", "anime", "photorealistic", "storybook"]).default("fantasy"),
    music_mood: z.enum(["ambient", "cinematic", "peaceful", "mysterious", "upbeat"]).default("ambient"),
    voice: z.string().default("alloy"),
    image_model: z.string().default("black-forest-labs/flux.1-schnell"),
    music_duration: z.number().int().min(10).max(120).default(30),
    output_dir: z.string().default("./story-output"),
    api_key: z.string().optional(),
});

function parseArgs(argv) {
    const args = {};
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg.startsWith("--")) {
            const key = arg.slice(2);
            const next = argv[i + 1];
            if (next && !next.startsWith("--")) {
                args[key] = next;
                i++;
            } else {
                args[key] = true;
            }
        }
    }
    // Convert numeric args
    ["scenes", "music_duration"].forEach(k => { if (args[k]) args[k] = parseInt(args[k], 10); });
    return args;
}

async function main() {
    const input = argsSchema.parse(parseArgs(process.argv));
    const apiKey = input.api_key || process.env.POLLINATIONS_API_KEY;
    if (!apiKey) {
        console.error("Error: Provide --api_key or set POLLINATIONS_API_KEY env var");
        process.exit(1);
    }

    const client = new Pollinations({ apiKey });
    const outDir = join(process.cwd(), input.output_dir);
    const scenesDir = join(outDir, "scenes");
    const audioDir = join(outDir, "audio");
    [outDir, scenesDir, audioDir].forEach(d => { if (!existsSync(d)) mkdirSync(d, { recursive: true }); });

    console.log(`📖 Creating story: "${input.topic}" (${input.scenes} scenes, ${input.style} style)`);

    // 1. Plan the story
    const planningPrompt = `Write a ${input.scenes}-scene ${input.style} story about: ${input.topic}.
For each scene, provide:
1. scene_number (1-${input.scenes})
2. narrative_text (2-4 paragraphs)
3. image_prompt (detailed, visual, for Flux Schnell, ${input.style} style)
4. music_mood_tag (one of: ${input.music_mood})
Return ONLY valid JSON array of scenes.`;

    console.log("🧠 Planning story with Nemotron...");
    const storyResponse = await client.text.generate({
        model: "nvidia/nemotron-3-ultra",
        messages: [
            { role: "system", content: "You are a creative story writer. Output ONLY valid JSON." },
            { role: "user", content: planningPrompt },
        ],
        temperature: 0.8,
        max_tokens: 4000,
    });

    let scenes;
    try {
        scenes = JSON.parse(storyResponse.choices[0].message.content);
    } catch (e) {
        console.error("Failed to parse story JSON:", e);
        console.log("Raw response:", storyResponse.choices[0].message.content);
        process.exit(1);
    }

    // 2. Generate images for each scene
    console.log(`🎨 Generating ${scenes.length} illustrations...`);
    for (const scene of scenes) {
        const imgPath = join(scenesDir, `scene-${String(scene.scene_number).padStart(2, "0")}.png`);
        console.log(`  Scene ${scene.scene_number}...`);
        await client.image.generate({
            model: input.image_model,
            prompt: scene.image_prompt,
            width: 1024,
            height: 1024,
            output: imgPath,
        });
        scene.image_file = `scenes/${imgPath.split("/").pop()}`;
    }

    // 3. Generate background music
    const musicPath = join(audioDir, "background-music.mp3");
    console.log(`🎵 Generating background music (${input.music_mood})...`);
    await client.audio.generate({
        model: "elevenlabs/music",
        prompt: `${input.music_mood} background music for ${input.style} story, ${input.music_duration} seconds, instrumental`,
        duration: input.music_duration,
        output: musicPath,
    });

    // 4. Generate narration
    const fullNarration = scenes.map(s => s.narrative_text).join("\n\n");
    const narrationPath = join(audioDir, "narration.mp3");
    console.log(`🎙️ Generating narration (${input.voice})...`);
    await client.audio.generate({
        model: "elevenlabs/tts",
        voice: input.voice,
        text: fullNarration,
        output: narrationPath,
    });

    // 5. Save story.json and story.md
    const storyData = { topic: input.topic, style: input.style, scenes, generated_at: new Date().toISOString() };
    writeFileSync(join(outDir, "story.json"), JSON.stringify(storyData, null, 2));

    const md = scenes.map(s => `## Scene ${s.scene_number}\n\n${s.narrative_text}\n\n![Scene ${s.scene_number}](${s.image_file})\n`).join("\n---\n\n");
    writeFileSync(join(outDir, "story.md"), `# ${input.topic}\n\nStyle: ${input.style}\n\n${md}`);

    console.log(`✅ Story complete! Output: ${outDir}`);
    console.log(`   - story.json (data)`);
    console.log(`   - story.md (readable)`);
    console.log(`   - scenes/ (${scenes.length} images)`);
    console.log(`   - audio/background-music.mp3`);
    console.log(`   - audio/narration.mp3`);
}

main().catch(err => {
    console.error("Error:", err.message);
    process.exit(1);
});