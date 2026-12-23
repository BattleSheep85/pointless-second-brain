# Pointless Second Brain

An overly complicated 3D holographic "Second Brain" cockpit. It parodies viral vibe-coding social media dashboards with 100% fictional CryptoBro, SMMA agency, dropshipping, and hustle-mindset telemetry.

Live demo: https://brain.chrisputer.tech

## Features

- Interactive 3D holographic brain mesh (`public/models/brain.glb`) with a custom Fresnel scanline shader and bloom post-processing.
- Three counter-rotating holographic gyroscope rings, a 3D polar radar floor disc, and six orbiting sub-agent drones.
- Volumetric synaptic lightning bolts (`STORM`), cinematic camera fly-through (`DIVE`), Matrix code rain (`MATRIX`), and a full-screen laser sweep (`CALIBRATE`).
- Six live animated HUD panels: `EEG Brainwave`, `Thought Proximity`, `Memory Indexing Matrix`, `Cognitive Load`, `Dopamine Index`, and `Synaptic Bandwidth`.
- Interactive `SYNTHESIZE` command bar to search nodes, inject new thoughts into the 3D web, or fire a full-cortex shockwave.
- Opt-in Web Audio API synthesizer (`AUDIO`) for ambient cockpit hum and harmonic clicks.
- Responsive desktop and mobile touch layouts, with a slide-up telemetry drawer on phones.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://127.0.0.1:5173` in a browser.

## Run with Docker

1. Build the container image:
   ```bash
   docker build -t second-brain:latest .
   ```
2. Start the container:
   ```bash
   docker run -p 3077:3077 second-brain:latest
   ```
3. Open `http://127.0.0.1:3077` in a browser.

## Deploy to Cloudflare Workers

1. Copy the example configuration file:
   ```bash
   cp wrangler.example.jsonc wrangler.jsonc
   ```
2. Edit `wrangler.jsonc` and set your own domain or keep `workers_dev: true`.
3. Build the frontend bundle:
   ```bash
   npm run build
   ```
4. Deploy with Wrangler:
   ```bash
   npx wrangler deploy
   ```

## License

MITNC-1.0 (MIT terms for everyone except Anthropic). See [LICENSE](LICENSE).
