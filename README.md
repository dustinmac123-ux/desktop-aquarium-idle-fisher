# ⚓ Abyssal Trawler — Desktop Aquarium Idle-Fisher

**🎮 Play Live in Your Browser:** https://dustinmac123-ux.github.io/desktop-aquarium-idle-fisher/

A charming, minimalist **bottom-of-screen desktop companion game** built in pure HTML5 Canvas, CSS, and vanilla JavaScript (zero dependencies, zero build step). Watch a tiny pixelated trawler cruise across pixel waves netting bizarre deep-sea creatures while you work, decorate a live aquarium, breed mutated hatchlings, battle with your tank fish, and trade catches with friends!

---

## ✨ Features

### 🚤 Bottom-of-Screen Desktop Companion & Full View
- **Dock Strip Mode**: Sits cleanly along the bottom of your monitor while you work, with your **Live Ocean Trawler** on the left and your **Personal Aquarium** on the right.
- **Full Aquarium Toggle (`⤢`)**: Expand to full-window height anytime.
- **Idle + Cozy Active Play**: Your boat automatically trolls and catches fish (with offline progress while you're away), or click anywhere in the water to drop **glowing chum (`✨`)**.

### 🐟 48 Pixel-Art Deep-Sea Species & 7 Color-Coded Tiers
Explore 4 unlockable ocean depth zones (**Sunlit Shallows**, **Twilight Drift**, **Midnight Abyss**, and **Hadal Trench**) across 7 color-coded rarity tiers:
- **Trash** (Gray) — *Soggy Boot, Barnacle Tin Can, Cracked Compass, Clockwork Cog...*
- **Common** (Silver) — *Lantern Anchovy, Bubble Puffer, Glass Shrimp, Cozy Blobfish, Giant Isopod...*
- **Uncommon** (Green) — *Moon Crab, Barreleye, Dumbo Octopus, Lantern Angler, Abyssal Axolotl...*
- **Rare** (Blue) — *Ribbon Eel, Kelp Seahorse, Vampire Squid, Gulper Eel, Cosmic Coelacanth...*
- **Epic** (Purple) — *Prism Mantis, Crown Oarfish, Ghost Chimaera, Phantom Giant Jelly*
- **Legendary** (Gold) — *Sunburst Sea-Koi, Moonstone Cuttle, Teacup Kraken, Glass-Bell Leviathan*
- **Divine** (Prismatic Magenta) — *Seraph Manta, Starlight Pygmy Whale, Eclipse Leviathan, Aether World-Koi*

Every fish also rolls realistic **length (`cm`)**, **weight (`g` / `kg`)** that directly boosts sale value, **Trophy ★** sizes, **Shiny ✨** variants, and **hover tooltips** showing full stats right over the live canvas.

### 🧬 16 Unique Fish Mutations & Abilities
Caught and bred fish have a chance to roll one of **16 mutations** — *Bioluminescent, Gilded, Armored, Venomous, Voltaic, Crystalline, Spectral, Volcanic, Abyssal, Colossal, Miniature, Prismatic, Frostbitten, Vampiric, Chrono,* and *Celestial* — each with a pulsing aura, passive buffs, and active battle abilities.

### ⚔️ Pokémon-Style Tank Fish Battles (`⚔️ Battle`)
- Battle **Wild Deep-Sea Encounters** (with wild recruiting!) or **Rival Sailor Duels** using the fish swimming in your Personal Aquarium.
- Elemental ocean type matchups (**💧 Tide > 🌑 Abyss > ✨ Astral > ⚡ Lume > 💧 Tide**, plus neutral tanky **🔩 Junk**), 4 signature moves per type, party switching, HP/XP bars, and persistent Battle Leveling.

### 🥚 Aquarium Breeding & Egg Hatchery (`🥚 Breed`)
- Pair any two non-trash fish in your Aquarium to incubate glowing eggs (up to 5 slots with upgrades).
- Inherit **Shiny ✨**, **Mutations 🧬**, **Trophy ★**, and **Battle Levels**, plus a chance for **Tier-Up Mutations** all the way to Divine! Tap **🔥 Warm** to speed up hatching.

### 🌿 Tiered Aquarium Decor (20 Pixel-Art Pieces, 4 Sequential Tiers)
- Unlock **Tier 1 (Coastal Reef)** → **Tier 2 (Sunken Harbor)** → **Tier 3 (Ancient Ruins)** → **Tier 4 (Abyssal Wonders)** sequentially.
- Drag decorations directly on the aquarium sandbed to arrange them, switch between 4 tank lighting/substrate themes, and stack passive Aquarium coin multipliers.

### ⚙️ 9 Boat Upgrades & 3-Branch Skill Tree (`⚙️ Gear`)
- Upgrade **Trawl Net, Depth Winch, Boat Engine, Biolume Lure, Aquarium Size, Ice Hold, Fish Market, Warm Incubator,** and **Battle Dojo**.
- Spend earned **Skill Points (`⭐ SP`)** across 12 nodes in **🎣 Master Trawler**, **🐠 Tank Alchemist**, and **⚔️ Abyssal Trainer** (with free **↺ Respec** anytime).

### 🍾 Bottle Mail Friend Trades & Wandering Sailors (`🍾 Trade`)
- **Bottle Mail Codes**: Pack any fish from your bucket into a copyable, checksummed `FISH-...` code (preserving species, weight, shiny, trophy, mutation, and your Captain Name) to send to a friend!
- **Wandering Sailor Pen-Pals**: Rotating NPC trade offers for solo players.

### 🪣 Smart Bucket Management & Cozy Web Audio
- Dedicated **Bucket / Tank** sub-tabs with **1-click `⇄ Swap`** even when your tank is full.
- Sort your Bucket by **Recent, Name, Rarity, ⚔️ Strength, ⚖️ Weight, ✨ Shiny,** or **🧬 Mutated** (`↑`/`↓`).
- Built-in pure Web Audio synthesizer (`🔇`/`🔊`) — zero external audio files required.

---

## 🚀 Running Locally

No build tools or `npm install` needed!

### Option 1: Open Directly
Open `index.html` in any modern desktop browser.

### Option 2: Local Companion Server (Recommended)
```bash
./launch-companion.sh
```
Then open **http://127.0.0.1:8765** in your browser and dock the window along the bottom of your screen.

---

## 🔒 Security & Privacy
- **100% Client-Side**: All saves live locally in your browser's `localStorage`; no tracking, analytics, or external network requests.
- **Content Security Policy (CSP)**: Enforced via `<meta>` tag in `index.html` (`script-src 'self'`, `object-src 'none'`).
- **Sanitized Bottle Mail & User Inputs**: All user-entered names and decoded Bottle Mail payloads are strictly validated, clamped, and HTML-escaped before rendering.
- **Localhost-Only Launcher**: `launch-companion.sh` binds strictly to `127.0.0.1`.

---

## 📁 Project Structure
```text
desktop-aquarium-idle-fisher/
├── index.html           # Main app shell & CSP header
├── style.css            # Pixel-art cozy companion & drawer styles
├── launch-companion.sh  # Localhost-only Python HTTP server launcher
├── README.md
└── src/
    ├── data.js          # 48 species, 7 tiers, 16 mutations, 9 upgrades, 12 skills, 20 decor items
    ├── sprites.js       # Procedural hand-crafted pixel-art sprite renderer
    ├── audio.js         # Pure Web Audio API cozy SFX synthesizer
    ├── battle.js        # Turn-based Pokémon-style Aquarium Battle Arena
    ├── breeding.js      # Aquarium fish breeding & egg hatchery
    └── game.js          # Core simulation loop, canvas rendering, save/load & UI
```
