// ============================================================================
// Abyssal Trawler — Cozy Aquarium Fish Breeding & Egg Hatchery
// ============================================================================

window.FISH_BREEDING = (() => {
  const { ZONES, RARITIES, SPECIES, MUTATIONS, getSpeciesById, getMutationById } = window.FISH_DATA;
  const SPRITES = window.SPRITES;
  const AUDIO = window.COZY_AUDIO;

  const MAX_EGGS = 3;
  let parentAId = '';
  let parentBId = '';

  function getBreedableFish(state) {
    // Allow breeding from Aquarium Residents (non-trash fish)
    return (state.tank || []).filter(f => {
      const sp = getSpeciesById(f.speciesId);
      return sp && sp.rarity !== 'trash';
    });
  }

  function calcBreedCost(fishA, fishB) {
    const spA = getSpeciesById(fishA.speciesId);
    const spB = getSpeciesById(fishB.speciesId);
    const rA = (RARITIES[spA.rarity] || RARITIES.common).rank;
    const rB = (RARITIES[spB.rarity] || RARITIES.common).rank;
    return Math.round(20 + (rA + rB) * 18);
  }

  function getMaxEggs(state) {
    const lvl = (state.upgrades && state.upgrades.incubator) || 0;
    return 3 + (lvl >= 2 ? 1 : 0) + (lvl >= 5 ? 1 : 0);
  }

  function hasSkill(state, id) {
    return Array.isArray(state.skills) && state.skills.includes(id);
  }

  function calcIncubationSec(fishA, fishB, state) {
    const spA = getSpeciesById(fishA.speciesId);
    const spB = getSpeciesById(fishB.speciesId);
    const rA = (RARITIES[spA.rarity] || RARITIES.common).rank;
    const rB = (RARITIES[spB.rarity] || RARITIES.common).rank;
    const base = 18 + Math.round((rA + rB) * 4);
    const incLvl = (state && state.upgrades && state.upgrades.incubator) || 0;
    const speedMult = Math.max(0.4, 1 - incLvl * 0.10);
    return Math.max(8, Math.round(base * speedMult));
  }

  function getShinyOdds(fishA, fishB, state) {
    const bonus = (state && hasSkill(state, 'shiny_genes')) ? 0.15 : 0;
    const base = (fishA.shiny && fishB.shiny) ? 0.45 : (fishA.shiny || fishB.shiny) ? 0.22 : 0.06;
    return Math.min(0.85, base + bonus);
  }

  function rollOffspringSpecies(fishA, fishB, state) {
    const spA = getSpeciesById(fishA.speciesId);
    const spB = getSpeciesById(fishB.speciesId);
    const rA = (RARITIES[spA.rarity] || RARITIES.common).rank;
    const rB = (RARITIES[spB.rarity] || RARITIES.common).rank;
    const sameSpecies = spA.id === spB.id;
    const mutBonus = (state && hasSkill(state, 'mutagen')) ? 0.15 : 0;
    const mutationChance = (sameSpecies ? 0.15 : 0.22) + mutBonus;

    if (Math.random() < mutationChance) {
      // Mutate up 1 tier (up to Divine = rank 6) in either parent's zone
      const targetRank = Math.min(6, Math.max(rA, rB) + 1);
      const zones = [spA.zone, spB.zone];
      const candidates = SPECIES.filter(s =>
        zones.includes(s.zone) && (RARITIES[s.rarity] || RARITIES.common).rank === targetRank
      );
      if (candidates.length > 0) {
        return {
          species: candidates[Math.floor(Math.random() * candidates.length)],
          mutated: true
        };
      }
    }
    return {
      species: Math.random() < 0.5 ? spA : spB,
      mutated: false
    };
  }

  function getMutationInheritOdds(fishA, fishB, state) {
    const pMuts = [fishA.mutation, fishB.mutation].filter(Boolean);
    const mutagenBonus = (state && hasSkill(state, 'mutagen')) ? 0.15 : 0;
    if (pMuts.length === 2) return Math.min(0.85, 0.55 + mutagenBonus);
    if (pMuts.length === 1) return Math.min(0.75, 0.35 + mutagenBonus);
    return 0;
  }

  function createEgg(fishA, fishB, ctxApi) {
    const state = ctxApi.state;
    const { species, mutated } = rollOffspringSpecies(fishA, fishB, state);
    const shiny = Math.random() < getShinyOdds(fishA, fishB, state);
    const trophyChance = (fishA.trophy || fishB.trophy) ? 0.35 : 0.15;
    const trophy = Math.random() < trophyChance;
    const avgLvl = Math.floor(((fishA.level || 1) + (fishB.level || 1)) * 0.5);
    const startLvl = Math.max(1, Math.floor(avgLvl * 0.65));

    const sec = calcIncubationSec(fishA, fishB, state);
    const rar = RARITIES[species.rarity] || RARITIES.common;

    // Mutation inheritance (35%/50% if 1 parent mutated, 55%/70% if both, or 15%/25% fresh random mutation!)
    let mutation = null;
    const pMuts = [fishA.mutation, fishB.mutation].filter(Boolean);
    const inheritChance = getMutationInheritOdds(fishA, fishB, state);
    if (pMuts.length > 0 && Math.random() < inheritChance) {
      mutation = pMuts[Math.floor(Math.random() * pMuts.length)];
    } else if (Math.random() < (hasSkill(state, 'mutagen') ? 0.25 : 0.15)) {
      mutation = MUTATIONS[Math.floor(Math.random() * MUTATIONS.length)].id;
    }

    return {
      uid: 'egg_' + Math.random().toString(36).slice(2, 9),
      speciesId: species.id,
      shiny,
      trophy,
      mutated,
      mutation,
      startLvl,
      parentNames: `${getSpeciesById(fishA.speciesId).name} × ${getSpeciesById(fishB.speciesId).name}`,
      color: shiny ? '#ffe57f' : (mutation ? getMutationById(mutation).color : rar.color),
      durationMs: sec * 1000,
      hatchAt: Date.now() + sec * 1000
    };
  }

  function hatchEgg(egg, ctxApi) {
    const isTwin = hasSkill(ctxApi.state, 'twin_eggs') && Math.random() < 0.25;
    const count = isTwin ? 2 : 1;
    let lastBaby = null;
    for (let i = 0; i < count; i++) {
      const baby = ctxApi.createFishInstance(egg.speciesId, {
        shiny: egg.shiny,
        trophy: egg.trophy,
        mutation: egg.mutation || null,
        fromCaptain: isTwin ? '🐣 Twin Hatchling' : (egg.mutated ? '✨ Mutated Hatchling' : '🐣 Tank Hatchling')
      });
      baby.level = egg.startLvl || 1;
      baby.xp = 0;

      ctxApi.recordDiscovery(baby);
      ctxApi.state.totalHatched = (ctxApi.state.totalHatched || 0) + 1;

      const cap = ctxApi.getTankCapacity();
      if (ctxApi.state.tank.length < cap) {
        ctxApi.state.tank.push(baby);
        ctxApi.syncTankActors();
      } else {
        ctxApi.state.bucket.unshift(baby);
      }
      ctxApi.showCatchToast(baby);
      lastBaby = baby;
    }

    const sp = getSpeciesById(lastBaby.speciesId);
    AUDIO.playCatch(sp.rarity, lastBaby.shiny);
    ctxApi.updateHudNumbers();
    ctxApi.saveState();
    return { baby: lastBaby };
  }

  function renderBreedingPanel(titleEl, actionsEl, bodyEl, ctxApi, rerender) {
    const state = ctxApi.state;
    if (!state.eggs) state.eggs = [];
    const maxEggs = getMaxEggs(state);

    const hatchedCount = state.totalHatched || 0;
    titleEl.textContent = `🥚 Aquarium Hatchery (${state.eggs.length}/${maxEggs} Eggs)`;

    const breedable = getBreedableFish(state);

    // Ensure valid parent selections
    if (!breedable.some(f => f.uid === parentAId)) parentAId = breedable[0] ? breedable[0].uid : '';
    if (!breedable.some(f => f.uid === parentBId) || parentBId === parentAId) {
      const other = breedable.find(f => f.uid !== parentAId);
      parentBId = other ? other.uid : '';
    }

    // ---- Section 1: Pair Two Tank Fish ----
    const pairCard = document.createElement('div');
    pairCard.className = 'card card-col';

    if (breedable.length < 2) {
      pairCard.innerHTML = `
        <div class="card-title">Breed Tank Fish <span class="badge">Hatched: ${hatchedCount} 🐣</span></div>
        <div class="card-sub">
          Place at least <strong>2 non-Trash fish</strong> into your <strong>Personal Aquarium</strong> to pair them!<br/>
          Offspring can inherit <strong>✨ Shiny</strong> traits, start at higher <strong>Battle Levels</strong>, and even <strong>mutate up a Tier</strong> (all the way to Divine!).
        </div>
      `;
    } else {
      const fishA = breedable.find(f => f.uid === parentAId);
      const fishB = breedable.find(f => f.uid === parentBId);
      const cost = calcBreedCost(fishA, fishB);
      const shinyPct = Math.round(getShinyOdds(fishA, fishB, state) * 100);
      const mutPct = (fishA.speciesId === fishB.speciesId ? 15 : 22) + (hasSkill(state, 'mutagen') ? 15 : 0);
      const inheritPct = Math.round(getMutationInheritOdds(fishA, fishB, state) * 100);
      const randomMutPct = hasSkill(state, 'mutagen') ? 25 : 15;
      const pMutNames = [fishA.mutation, fishB.mutation]
        .filter(Boolean)
        .map(id => getMutationById(id)?.name)
        .filter(Boolean);
      const uniqueMutNames = [...new Set(pMutNames)];
      const hatchSec = calcIncubationSec(fishA, fishB, state);
      const canBreed = state.eggs.length < maxEggs && state.coins >= cost;

      const makeOpts = (selectedUid, excludeUid) => breedable.map(f => {
        const sp = getSpeciesById(f.speciesId);
        const rar = RARITIES[sp.rarity] || RARITIES.common;
        const m = getMutationById(f.mutation);
        const disabled = f.uid === excludeUid ? 'disabled' : '';
        const sel = f.uid === selectedUid ? 'selected' : '';
        return `<option value="${f.uid}" ${sel} ${disabled}>${f.shiny ? '✨ ' : ''}${sp.name}${m ? ` [🧬${m.name}]` : ''} [${rar.label}] Lv.${f.level || 1}</option>`;
      }).join('');

      pairCard.innerHTML = `
        <div class="card-title">Pair Aquarium Fish <span class="badge">Hatched: ${hatchedCount} 🐣</span></div>
        <div class="breed-selectors">
          <select id="sel-parent-a" class="text-input">${makeOpts(parentAId, parentBId)}</select>
          <span style="font-size:14px; color:var(--accent-warm)">♥</span>
          <select id="sel-parent-b" class="text-input">${makeOpts(parentBId, parentAId)}</select>
        </div>
        <div class="card-sub">
          ✨ Shiny: <strong style="color:#ffe57f">${shinyPct}%</strong> ·
          ⬆️ Tier-Up: <strong style="color:#c278ff">${mutPct}%</strong> ·
          ⏱️ ${hatchSec}s<br/>
          🧬 Mutation Pass-On: ${
            uniqueMutNames.length > 0
              ? `<strong style="color:#5effea">${inheritPct}%</strong> to inherit <strong>${uniqueMutNames.join(' / ')}</strong> (+${randomMutPct}% random)`
              : `<strong style="color:#5effea">${randomMutPct}%</strong> random mutation (pair mutated parents for 35%–70% pass-on!)`
          }
        </div>
        <div class="btn-row" style="margin-top:2px;">
          <button id="btn-start-breed" class="${canBreed ? 'primary-btn' : 'btn'}" ${canBreed ? '' : 'disabled'}>
            ${state.eggs.length >= maxEggs ? `Incubator Full (${maxEggs}/${maxEggs})` : `🥚 Lay Egg (🐚 ${cost})`}
          </button>
        </div>
      `;

      pairCard.querySelector('#sel-parent-a').onchange = (e) => {
        parentAId = e.target.value;
        rerender();
      };
      pairCard.querySelector('#sel-parent-b').onchange = (e) => {
        parentBId = e.target.value;
        rerender();
      };
      pairCard.querySelector('#btn-start-breed').onclick = () => {
        if (!canBreed) return;
        state.coins -= cost;
        state.eggs.push(createEgg(fishA, fishB, ctxApi));
        AUDIO.playPlop();
        ctxApi.updateHudNumbers();
        ctxApi.saveState();
        rerender();
      };
    }
    bodyEl.appendChild(pairCard);

    // ---- Section 2: Active Egg Incubator ----
    const incLbl = document.createElement('div');
    incLbl.className = 'section-label';
    incLbl.textContent = `Incubator (${state.eggs.length}/${maxEggs})`;
    bodyEl.appendChild(incLbl);

    if (state.eggs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No eggs incubating yet. Pair two fish from your aquarium above!';
      bodyEl.appendChild(empty);
      return;
    }

    const now = Date.now();
    state.eggs.forEach((egg, idx) => {
      const remMs = Math.max(0, egg.hatchAt - now);
      const pct = Math.min(100, Math.round(((egg.durationMs - remMs) / Math.max(1, egg.durationMs)) * 100));
      const ready = remMs <= 0;

      const card = document.createElement('div');
      card.className = 'card';
      card.style.borderLeft = `3px solid ${egg.color}`;
      card.innerHTML = `
        <div class="card-sprite">
          <div class="egg-orb ${ready ? 'egg-ready' : ''}" style="background: radial-gradient(circle at 35% 30%, #ffffff, ${egg.color}); box-shadow: 0 0 10px ${egg.color};"></div>
        </div>
        <div class="card-info">
          <div class="card-title">
            <span style="color:${egg.color}">${ready ? '✨ Ready to Hatch!' : 'Incubating Egg'}</span>
            ${egg.shiny ? '<span class="badge" style="color:#ffe57f">✨ Glowing</span>' : ''}
            ${egg.mutation ? `<span class="badge" style="color:${egg.color}">🧬 Mutated</span>` : ''}
          </div>
          <div class="card-sub">${egg.parentNames}</div>
          <div class="hp-bar-wrap" style="margin-top:5px;">
            <div class="hp-bar-fill" style="width:${pct}%; background:${egg.color};"></div>
          </div>
        </div>
        <div class="btn-row">
          ${ready
            ? `<button class="primary-btn js-hatch">🐣 Hatch</button>`
            : `<button class="btn js-warm" title="Tap to warm egg (-5s)">🔥 ${Math.ceil(remMs / 1000)}s</button>`}
        </div>
      `;

      const warmBtn = card.querySelector('.js-warm');
      if (warmBtn) {
        warmBtn.onclick = () => {
          egg.hatchAt = Math.max(Date.now(), egg.hatchAt - 5000);
          AUDIO.playPlop();
          ctxApi.saveState();
          rerender();
        };
      }
      const hatchBtn = card.querySelector('.js-hatch');
      if (hatchBtn) {
        hatchBtn.onclick = () => {
          state.eggs.splice(idx, 1);
          hatchEgg(egg, ctxApi);
          rerender();
        };
      }
      bodyEl.appendChild(card);
    });
  }

  return {
    renderBreedingPanel
  };
})();
