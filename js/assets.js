const Assets = (() => {
  const images = {};
  const sounds = {};
  let muted = false;
  let masterVolume = 1.0;

  const CHAR_COLORS = ["green", "pink", "purple", "yellow", "beige"];
  const CHAR_STATES = ["idle", "front", "walk_a", "walk_b", "jump", "hit"];

  const imageManifest = {
    // Backgrounds
    bg_sky: "assets/backgrounds/background_solid_sky.png",
    bg_clouds: "assets/backgrounds/background_clouds.png",
    bg_fade_hills: "assets/backgrounds/background_fade_hills.png",
    bg_fade_trees: "assets/backgrounds/background_fade_trees.png",
    bg_fade_desert: "assets/backgrounds/background_fade_desert.png",

    // Grass terrain
    grass_top: "assets/tiles/terrain_grass_block_top.png",
    grass_top_l: "assets/tiles/terrain_grass_block_top_left.png",
    grass_top_r: "assets/tiles/terrain_grass_block_top_right.png",
    grass_l: "assets/tiles/terrain_grass_block_left.png",
    grass_r: "assets/tiles/terrain_grass_block_right.png",
    grass_center: "assets/tiles/terrain_grass_block_center.png",
    grass_block: "assets/tiles/terrain_grass_block.png",
    grass_plat_l: "assets/tiles/terrain_grass_horizontal_left.png",
    grass_plat_m: "assets/tiles/terrain_grass_horizontal_middle.png",
    grass_plat_r: "assets/tiles/terrain_grass_horizontal_right.png",

    // Sand terrain
    sand_top: "assets/tiles/terrain_sand_block_top.png",
    sand_top_l: "assets/tiles/terrain_sand_block_top_left.png",
    sand_top_r: "assets/tiles/terrain_sand_block_top_right.png",
    sand_l: "assets/tiles/terrain_sand_block_left.png",
    sand_r: "assets/tiles/terrain_sand_block_right.png",
    sand_center: "assets/tiles/terrain_sand_block_center.png",
    sand_block: "assets/tiles/terrain_sand_block.png",
    sand_plat_l: "assets/tiles/terrain_sand_horizontal_left.png",
    sand_plat_m: "assets/tiles/terrain_sand_horizontal_middle.png",
    sand_plat_r: "assets/tiles/terrain_sand_horizontal_right.png",

    // Water & Lava (para os buracos, estilo Sample A / Sample B)
    water_top: "assets/tiles/water_top.png",
    water: "assets/tiles/water.png",
    lava_top: "assets/tiles/lava_top.png",
    lava: "assets/tiles/lava.png",

    // Porta / Projéteis
    door_open: "assets/tiles/door_open.png",
    door_open_top: "assets/tiles/door_open_top.png",
    fireball: "assets/tiles/fireball.png",

    // Moving platform & props
    bridge: "assets/tiles/bridge.png",
    plank: "assets/tiles/block_plank.png",
    bush: "assets/tiles/bush.png",
    cactus: "assets/tiles/cactus.png",
    rock: "assets/tiles/rock.png",
    grass_deco: "assets/tiles/grass.png",
    mushroom_red: "assets/tiles/mushroom_red.png",
    mushroom_brown: "assets/tiles/mushroom_brown.png",
    fence: "assets/tiles/fence.png",
    torch_on_a: "assets/tiles/torch_on_a.png",
    torch_on_b: "assets/tiles/torch_on_b.png",
    sign_exit: "assets/tiles/sign_exit.png",
    sign_right: "assets/tiles/sign_right.png",

    // Collectibles, hazards, goals
    coin_a: "assets/tiles/coin_gold.png",
    coin_b: "assets/tiles/coin_gold_side.png",
    star: "assets/tiles/star.png",
    spikes: "assets/tiles/spikes.png",
    flag_green_a: "assets/tiles/flag_green_a.png",
    flag_green_b: "assets/tiles/flag_green_b.png",
    flag_yellow_a: "assets/tiles/flag_yellow_a.png",
    flag_yellow_b: "assets/tiles/flag_yellow_b.png",

    // HUD (sem borda branca)
    heart: "assets/tiles/heart.png",
    hud_heart: "assets/tiles/hud_heart.png",
    hud_heart_empty: "assets/tiles/hud_heart_empty.png",
    hud_coin: "assets/tiles/hud_coin.png",

    // Enemies
    slime_normal_a: "assets/enemies/slime_normal_walk_a.png",
    slime_normal_b: "assets/enemies/slime_normal_walk_b.png",
    slime_fire_a: "assets/enemies/slime_fire_walk_a.png",
    slime_fire_b: "assets/enemies/slime_fire_walk_b.png",
    slime_spike_a: "assets/enemies/slime_spike_walk_a.png",
    slime_spike_b: "assets/enemies/slime_spike_walk_b.png",
    snail_a: "assets/enemies/snail_walk_a.png",
    snail_b: "assets/enemies/snail_walk_b.png",
    mouse_a: "assets/enemies/mouse_walk_a.png",
    mouse_b: "assets/enemies/mouse_walk_b.png",
    ladybug_a: "assets/enemies/ladybug_walk_a.png",
    ladybug_b: "assets/enemies/ladybug_walk_b.png",
    worm_normal_a: "assets/enemies/worm_normal_move_a.png",
    worm_normal_b: "assets/enemies/worm_normal_move_b.png",
    bee_a: "assets/enemies/bee_a.png",
    bee_b: "assets/enemies/bee_b.png",
  };

  for (const color of CHAR_COLORS) {
    for (const state of CHAR_STATES) {
      imageManifest[`char_${color}_${state}`] = `assets/characters/character_${color}_${state}.png`;
    }
    imageManifest[`hud_char_${color}`] = `assets/tiles/hud_player_helmet_${color}.png`;
  }

  const soundManifest = {
    jump: "assets/sounds/sfx_jump.ogg",
    coin: "assets/sounds/sfx_coin.ogg",
    shield: "assets/sounds/sfx_gem.ogg",
    hurt: "assets/sounds/sfx_hurt.ogg",
    shieldBreak: "assets/sounds/sfx_disappear.ogg",
    win: "assets/sounds/sfx_magic.ogg",
    select: "assets/sounds/sfx_select.ogg",
    bump: "assets/sounds/sfx_bump.ogg",
  };

  function loadAll() {
    const imgPromises = Object.entries(imageManifest).map(([key, src]) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          images[key] = img;
          resolve();
        };
        img.onerror = () => {
          console.warn("Falha ao carregar imagem:", src);
          resolve();
        };
        img.src = src;
      });
    });

    for (const [key, src] of Object.entries(soundManifest)) {
      const audio = new Audio(src);
      audio.preload = "auto";
      sounds[key] = audio;
    }

    return Promise.all(imgPromises);
  }

  function playSound(name, volume = 0.55) {
    if (muted || masterVolume <= 0) return;
    const base = sounds[name];
    if (!base) return;
    try {
      const clone = base.cloneNode();
      clone.volume = Math.max(0, Math.min(1, volume * masterVolume));
      clone.play().catch(() => {});
    } catch (_) {}
  }

  function setMasterVolume(val) {
    masterVolume = Math.max(0, Math.min(1, val));
    if (bgmGain && audioCtx) {
      bgmGain.gain.setTargetAtTime(muted ? 0 : 0.06 * masterVolume, audioCtx.currentTime, 0.05);
    }
  }

  function getMasterVolume() {
    return masterVolume;
  }

  function toggleMute() {
    muted = !muted;
    if (bgmGain && audioCtx) {
      bgmGain.gain.setTargetAtTime(muted ? 0 : 0.06 * masterVolume, audioCtx.currentTime, 0.05);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  // ==================== TRILHA SONORA SUAVE DE FUNDO ====================
  let audioCtx = null;
  let bgmGain = null;
  let bgmTimer = null;
  let bgmStep = 0;

  const MELODY = [
    523.25, 0, 659.25, 783.99, 659.25, 0, 523.25, 587.33,
    659.25, 0, 587.33, 523.25, 440.00, 0, 493.88, 523.25,
    587.33, 0, 659.25, 698.46, 659.25, 0, 587.33, 523.25,
    493.88, 0, 587.33, 659.25, 523.25, 0, 392.00, 0,
  ];
  const BASS = [
    261.63, 0, 196.00, 0, 261.63, 0, 196.00, 0,
    220.00, 0, 164.81, 0, 220.00, 0, 196.00, 0,
    174.61, 0, 220.00, 0, 196.00, 0, 246.94, 0,
    196.00, 0, 146.83, 0, 261.63, 0, 196.00, 0,
  ];

  function playNote(freq, duration, type, relGain) {
    if (!audioCtx || !bgmGain || freq <= 0) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(relGain, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(bgmGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startMusic() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      bgmGain = audioCtx.createGain();
      bgmGain.gain.value = muted ? 0 : 0.06 * masterVolume;
      bgmGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (muted || masterVolume <= 0) return;
      const idx = bgmStep % MELODY.length;
      playNote(MELODY[idx], 0.19, "triangle", 0.7);
      playNote(BASS[idx], 0.22, "sine", 0.5);
      bgmStep++;
    }, 220);
  }

  return { loadAll, images, playSound, toggleMute, isMuted, setMasterVolume, getMasterVolume, startMusic };
})();
