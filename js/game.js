(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const TILE = 45;
  const ROWS = 12;
  const LOGICAL_HEIGHT = ROWS * TILE; // 540
  let viewScale = 1;
  let logicalWidth = 960;
  let logicalHeight = 540;
  let worldOffsetY = 0;

  function resizeCanvas() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    // Mantém os elementos em tamanho normal e eleva a base do chão para equilibrar céu/chão
    viewScale = h < LOGICAL_HEIGHT ? h / LOGICAL_HEIGHT : Math.min(1.25, Math.max(1, h / 820));
    logicalWidth = w / viewScale;
    logicalHeight = h / viewScale;
    worldOffsetY = Math.max(0, logicalHeight - LOGICAL_HEIGHT - 90);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const GRAVITY = 1480;
  const MOVE_SPEED = 215;
  const JUMP_VY = -645;
  const MAX_FALL = 780;

  // Telas e botões
  const topControls = document.getElementById("top-controls");
  const screenMenu = document.getElementById("screen-menu");
  const screenPause = document.getElementById("screen-pause");
  const screenClear = document.getElementById("screen-level-clear");
  const screenGameOver = document.getElementById("screen-gameover");
  const screenVictory = document.getElementById("screen-victory");

  const btnPlay = document.getElementById("btn-play");
  const btnNextLevel = document.getElementById("btn-next-level");
  const btnRetryGame = document.getElementById("btn-retry-game");
  const btnGameOverMenu = document.getElementById("btn-gameover-menu");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnVictoryMenu = document.getElementById("btn-victory-menu");
  const btnMenu = document.getElementById("btn-menu");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseMute = document.getElementById("btn-pause-mute");
  const sliderVolume = document.getElementById("slider-volume");
  const btnPauseMap = document.getElementById("btn-pause-map");
  const btnPauseFullscreen = document.getElementById("btn-pause-fullscreen");
  const btnPauseResume = document.getElementById("btn-pause-resume");

  const clearTitle = document.getElementById("clear-title");
  const clearStats = document.getElementById("clear-stats");
  const victoryStats = document.getElementById("victory-stats");

  // Estado global do jogo
  let gameState = "menu"; // "menu" | "playing" | "clear" | "gameover" | "victory"
  let selectedChar = "green";
  let currentLevelIdx = 0;
  let hp = 3;
  let totalCoinsCollected = 0;

  // Estado da fase atual
  let levelData = null;
  let grid = [];
  let mapCols = 0;
  let coins = [];
  let shields = [];
  let spikes = [];
  let enemies = [];
  let movingPlatforms = [];
  let decorations = [];
  let projectiles = [];
  let particles = [];
  let goal = null;

  let levelCoins = 0;
  let levelTotalCoins = 10;
  let timeLeft = 100;
  let cameraX = 0;
  let animTime = 0;
  let lastTime = 0;

  const player = {
    x: 0,
    y: 0,
    w: 32,
    h: 38,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    hasShield: false,
    invulnTimer: 0,
    walkTimer: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
  };

  const keys = {
    left: false,
    right: false,
    jump: false,
    lastDir: 1,
  };

  // ==================== CONTROLES ====================
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space", " "].includes(e.key) || e.code === "Space") {
      e.preventDefault();
    }
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      document.activeElement.blur();
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA" || e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      if (!keys.left) keys.lastDir = -1;
      keys.left = true;
    }
    if (e.code === "ArrowRight" || e.code === "KeyD" || e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      if (!keys.right) keys.lastDir = 1;
      keys.right = true;
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      if (!e.repeat) {
        player.jumpBufferTimer = 0.13;
      }
      keys.jump = true;
    }
    if ((e.code === "KeyR" || e.key === "r" || e.key === "R") && gameState === "playing") {
      loadLevel(currentLevelIdx);
    }
    if (e.code === "KeyM" || e.key === "m" || e.key === "M") {
      toggleMuteUI();
    }
    if (e.code === "Escape" || e.key === "Escape") {
      if (gameState === "playing") openPauseMenu();
      else if (gameState === "paused") closePauseMenu();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA" || e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      keys.left = false;
    }
    if (e.code === "ArrowRight" || e.code === "KeyD" || e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      keys.right = false;
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      keys.jump = false;
    }
  });

  window.addEventListener("blur", () => {
    keys.left = false;
    keys.right = false;
    keys.jump = false;
  });

  function showOverlay(overlay) {
    [screenMenu, screenPause, screenClear, screenGameOver, screenVictory].forEach((el) =>
      el.classList.remove("active")
    );
    if (overlay) overlay.classList.add("active");
    if (topControls) {
      topControls.style.display = gameState === "playing" ? "flex" : "none";
    }
  }

  function updateSoundUI() {
    const muted = Assets.isMuted();
    const vol = Math.round(Assets.getMasterVolume() * 100);
    btnPauseMute.textContent = muted || vol === 0 ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  }

  function toggleMuteUI() {
    Assets.toggleMute();
    updateSoundUI();
  }

  function openPauseMenu() {
    if (gameState !== "playing") return;
    gameState = "paused";
    showOverlay(screenPause);
  }

  function closePauseMenu() {
    if (gameState !== "paused") return;
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      document.activeElement.blur();
    }
    gameState = "playing";
    showOverlay(null);
  }

  // Seleção de personagem
  document.querySelectorAll(".char-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".char-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedChar = btn.dataset.char;
      Assets.playSound("select", 0.45);
    });
  });

  // Botões de fase no menu
  document.querySelectorAll(".level-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.level);
      Assets.playSound("select", 0.5);
      startNewGame(idx);
    });
  });

  btnPlay.addEventListener("click", () => {
    Assets.playSound("select", 0.5);
    startNewGame(0);
  });

  btnNextLevel.addEventListener("click", () => {
    Assets.playSound("select", 0.5);
    if (currentLevelIdx + 1 < LEVELS.length) {
      loadLevel(currentLevelIdx + 1);
      gameState = "playing";
      showOverlay(null);
    }
  });

  btnRetryGame.addEventListener("click", () => {
    Assets.playSound("select", 0.5);
    hp = 3;
    loadLevel(currentLevelIdx);
    gameState = "playing";
    showOverlay(null);
  });

  btnPlayAgain.addEventListener("click", () => {
    Assets.playSound("select", 0.5);
    startNewGame(0);
  });

  [btnGameOverMenu, btnVictoryMenu, btnPauseMap].forEach((btn) => {
    btn.addEventListener("click", () => {
      Assets.playSound("select", 0.4);
      gameState = "menu";
      showOverlay(screenMenu);
    });
  });

  btnMenu.addEventListener("click", () => {
    Assets.playSound("select", 0.4);
    openPauseMenu();
  });

  btnPauseResume.addEventListener("click", () => {
    Assets.playSound("select", 0.4);
    closePauseMenu();
  });

  btnPauseRestart.addEventListener("click", () => {
    Assets.playSound("select", 0.4);
    loadLevel(currentLevelIdx);
    gameState = "playing";
    showOverlay(null);
  });

  btnPauseMute.addEventListener("click", toggleMuteUI);

  btnPauseFullscreen.addEventListener("click", () => {
    Assets.playSound("select", 0.4);
    const wrapper = document.getElementById("game-wrapper");
    if (!document.fullscreenElement) {
      wrapper.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  sliderVolume.addEventListener("input", (e) => {
    Assets.setMasterVolume(Number(e.target.value) / 100);
    updateSoundUI();
  });

  function startNewGame(startIdx) {
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      document.activeElement.blur();
    }
    Assets.startMusic();
    hp = 3;
    totalCoinsCollected = 0;
    loadLevel(startIdx);
    gameState = "playing";
    showOverlay(null);
  }

  // ==================== CARREGAMENTO DA FASE ====================
  function loadLevel(idx) {
    currentLevelIdx = idx;
    levelData = LEVELS[idx];
    grid = levelData.map.map((row) => row.split(""));
    mapCols = grid[0].length;

    coins = [];
    shields = [];
    spikes = [];
    projectiles = [];
    particles = [];
    goal = null;
    levelCoins = 0;
    timeLeft = levelData.timeLimit;
    cameraX = 0;

    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = false;
    player.hasShield = false;
    player.invulnTimer = 0;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < mapCols; c++) {
        const ch = grid[r][c];
        const wx = c * TILE;
        const wy = r * TILE;
        if (ch === "P") {
          player.x = wx + (TILE - player.w) / 2;
          player.y = wy + (TILE - player.h);
          grid[r][c] = ".";
        } else if (ch === "C") {
          coins.push({ x: wx + TILE / 2, y: wy + TILE / 2, r: 15, collected: false });
          grid[r][c] = ".";
        } else if (ch === "S") {
          shields.push({ x: wx + TILE / 2, y: wy + TILE / 2, r: 16, collected: false });
          grid[r][c] = ".";
        } else if (ch === "^") {
          spikes.push({ x: wx + 8, y: wy + TILE - 16, w: TILE - 16, h: 16, tileX: wx, tileY: wy });
          grid[r][c] = ".";
        } else if (ch === "F") {
          goal = { x: wx + 4, y: wy - TILE, w: TILE - 8, h: TILE * 2, tileX: wx, tileY: wy };
          grid[r][c] = ".";
        }
      }
    }

    levelTotalCoins = coins.length;

    enemies = levelData.enemies.map((e) => {
      const speed = e.speed || (e.type === "snail" ? 65 : e.type === "slime_fire" ? 95 : 80);
      return {
        type: e.type,
        x: e.col * TILE + 6,
        y: e.row * TILE + (TILE - 32),
        w: 34,
        h: 32,
        row: e.row,
        vx: speed,
        dir: 1,
        shoots: !!e.shoots,
        shootTimer: 1.4 + Math.random() * 1.0,
      };
    });

    movingPlatforms = levelData.movingPlatforms.map((p) => ({
      x: p.col * TILE,
      y: p.row * TILE,
      w: p.widthTiles * TILE,
      h: 24,
      tiles: p.widthTiles,
      minX: p.minCol * TILE,
      maxX: p.maxCol * TILE,
      speed: p.speed,
      dir: 1,
      dx: 0,
      dy: 0,
    }));

    decorations = (levelData.decorations || []).map((d) => ({
      type: d.type,
      x: d.col * TILE,
      y: d.row * TILE,
    }));
  }

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 70 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }

  // ==================== COLISÕES E FÍSICA ====================
  function isSolidTile(c, r) {
    if (r < 0 || r >= ROWS || c < 0 || c >= mapCols) return false;
    const ch = grid[r][c];
    return ch === "#" || ch === "=";
  }

  function rectOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function insetRect(r, padX, padY) {
    return {
      x: r.x + padX,
      y: r.y + padY,
      w: Math.max(4, r.w - padX * 2),
      h: Math.max(4, r.h - padY * 2),
    };
  }

  function handleHazardHit(sourceX) {
    if (player.invulnTimer > 0) return;

    if (player.hasShield) {
      player.hasShield = false;
      player.invulnTimer = 1.4;
      player.vy = -340;
      player.vx = player.x + player.w / 2 < sourceX ? -180 : 180;
      Assets.playSound("shieldBreak", 0.65);
      spawnParticles(player.x + player.w / 2, player.y + player.h / 2, "#facc15", 16);
      return;
    }

    loseLifeAndReset();
  }

  function loseLifeAndReset() {
    hp -= 1;
    Assets.playSound("hurt", 0.65);
    if (hp <= 0) {
      hp = 0;
      gameState = "gameover";
      showOverlay(screenGameOver);
    } else {
      loadLevel(currentLevelIdx);
    }
  }

  function update(dt) {
    animTime += dt;
    if (gameState !== "playing") return;

    // Timer de 100 segundos
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      loseLifeAndReset();
      return;
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    // 1. Atualiza plataformas móveis
    for (const plat of movingPlatforms) {
      const prevX = plat.x;
      const prevY = plat.y;
      plat.x += plat.speed * plat.dir * dt;
      if (plat.x >= plat.maxX) {
        plat.x = plat.maxX;
        plat.dir = -1;
      } else if (plat.x <= plat.minX) {
        plat.x = plat.minX;
        plat.dir = 1;
      }
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    }

    // 2. Input do jogador (última tecla pressionada tem prioridade)
    let moveDir = 0;
    if (keys.left && keys.right) {
      moveDir = keys.lastDir;
    } else if (keys.left) {
      moveDir = -1;
    } else if (keys.right) {
      moveDir = 1;
    }

    if (moveDir !== 0) {
      player.vx = moveDir * MOVE_SPEED;
      player.facing = moveDir;
    } else {
      player.vx = 0;
    }

    if (player.onGround) {
      player.coyoteTimer = 0.12;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);

    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_VY;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      Assets.playSound("jump", 0.5);
    }

    // Pulo variável: soltou o espaço cedo = pulinho baixo; segurou = pulo alto
    if (!keys.jump && player.vy < -220) {
      player.vy *= 0.6;
    }

    // Gravidade
    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);

    // 3. Movimento horizontal + colisão com tiles
    player.x += player.vx * dt;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > mapCols * TILE) player.x = mapCols * TILE - player.w;

    const topRow = Math.floor((player.y + 4) / TILE);
    const bottomRow = Math.floor((player.y + player.h - 4) / TILE);
    if (player.vx > 0) {
      const rightCol = Math.floor((player.x + player.w - 1) / TILE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(rightCol, r)) {
          player.x = rightCol * TILE - player.w;
          break;
        }
      }
    } else if (player.vx < 0) {
      const leftCol = Math.floor(player.x / TILE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(leftCol, r)) {
          player.x = (leftCol + 1) * TILE;
          break;
        }
      }
    }

    // 4. Movimento vertical + colisão com tiles e plataformas móveis
    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    player.onGround = false;

    const leftCol = Math.floor((player.x + 2) / TILE);
    const rightCol = Math.floor((player.x + player.w - 2) / TILE);

    if (player.vy >= 0) {
      const bRow = Math.floor((player.y + player.h) / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(c, bRow)) {
          player.y = bRow * TILE - player.h;
          player.vy = 0;
          player.onGround = true;
          break;
        }
      }

      // Colisão com plataformas móveis (pousa em cima e é carregado!)
      if (!player.onGround) {
        for (const plat of movingPlatforms) {
          const overlapX = player.x + player.w > plat.x + 2 && player.x < plat.x + plat.w - 2;
          const crossedTop = prevBottom <= plat.y + 10 && player.y + player.h >= plat.y;
          if (overlapX && crossedTop) {
            player.y = plat.y - player.h;
            player.vy = 0;
            player.onGround = true;
            player.x += plat.dx;
            break;
          }
        }
      }
    } else if (player.vy < 0) {
      const tRow = Math.floor(player.y / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(c, tRow)) {
          player.y = (tRow + 1) * TILE;
          player.vy = 0;
          Assets.playSound("bump", 0.35);
          break;
        }
      }
    }

    if (Math.abs(player.vx) > 10 && player.onGround) {
      player.walkTimer += dt * 8;
    } else {
      player.walkTimer = 0;
    }

    // 5. Cair em buraco
    if (player.y > LOGICAL_HEIGHT + 40) {
      loseLifeAndReset();
      return;
    }

    // 6. Coletar moedas
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    for (const coin of coins) {
      if (coin.collected) continue;
      const dist = Math.hypot(px - coin.x, py - coin.y);
      if (dist < 28) {
        coin.collected = true;
        levelCoins += 1;
        totalCoinsCollected += 1;
        Assets.playSound("coin", 0.18);
        spawnParticles(coin.x, coin.y, "#fbbf24", 8);
      }
    }

    // 7. Coletar escudo (estrela)
    for (const sh of shields) {
      if (sh.collected) continue;
      const dist = Math.hypot(px - sh.x, py - sh.y);
      if (dist < 30) {
        sh.collected = true;
        player.hasShield = true;
        Assets.playSound("shield", 0.65);
        spawnParticles(sh.x, sh.y, "#38bdf8", 12);
      }
    }

    // 8. Espinhos (caixa de dano justa, só quando encostar mesmo)
    const playerHitbox = insetRect(player, 8, 6);
    for (const sp of spikes) {
      if (rectOverlap(playerHitbox, sp)) {
        handleHazardHit(sp.x + sp.w / 2);
        if (gameState !== "playing") return;
      }
    }

    // 9. Inimigos patrulhando apenas sobre os blocos da própria base (sem cair nem voar)
    for (const en of enemies) {
      const nextX = en.x + en.vx * en.dir * dt;
      const leadX = en.dir > 0 ? nextX + en.w : nextX;
      const leadCol = Math.floor(leadX / TILE);
      const bodyRow = en.row;
      const groundRow = en.row + 1;

      const hasGroundAhead = isSolidTile(leadCol, groundRow);
      const hasWallAhead = isSolidTile(leadCol, bodyRow);
      const hasSpikeAhead = spikes.some(
        (sp) => Math.floor((sp.tileX + 4) / TILE) === leadCol && Math.floor(sp.tileY / TILE) === bodyRow
      );

      if (leadX < 0 || leadCol >= mapCols || !hasGroundAhead || hasWallAhead || hasSpikeAhead) {
        en.dir *= -1;
      } else {
        en.x = nextX;
      }

      // Inimigos atiradores lançam bolas de fogo quando o jogador está perto
      if (en.shoots) {
        en.shootTimer -= dt;
        const distToPlayer = Math.abs(player.x - en.x);
        if (en.shootTimer <= 0 && distToPlayer < 420) {
          en.shootTimer = 2.6;
          const shootDir = player.x < en.x ? -1 : 1;
          projectiles.push({
            x: en.x + en.w / 2,
            y: en.y + 8,
            w: 16,
            h: 16,
            vx: shootDir * 210,
            life: 2.5,
          });
        }
      }

      const enHitbox = insetRect(en, 9, 10);
      if (rectOverlap(playerHitbox, enHitbox)) {
        handleHazardHit(en.x + en.w / 2);
        if (gameState !== "playing") return;
      }
    }

    // 9b. Projéteis dos inimigos
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx * dt;
      pr.life -= dt;
      const prCol = Math.floor((pr.x + pr.w / 2) / TILE);
      const prRow = Math.floor((pr.y + pr.h / 2) / TILE);
      if (pr.life <= 0 || isSolidTile(prCol, prRow)) {
        projectiles.splice(i, 1);
        continue;
      }
      if (rectOverlap(playerHitbox, pr)) {
        projectiles.splice(i, 1);
        handleHazardHit(pr.x + pr.w / 2);
        if (gameState !== "playing") return;
      }
    }

    // 10. Bandeira de saída
    if (goal && rectOverlap(player, goal)) {
      Assets.playSound("win", 0.7);
      if (currentLevelIdx + 1 < LEVELS.length) {
        gameState = "clear";
        clearTitle.textContent = `${levelData.worldName} — ${levelData.name}`;
        clearStats.textContent = `Moedas: ${levelCoins}/${levelTotalCoins} • Tempo restante: ${Math.ceil(timeLeft)}s • Vidas: ${hp}/3`;
        showOverlay(screenClear);
      } else {
        gameState = "victory";
        victoryStats.textContent = `Você concluiu todas as 4 fases com ${hp} vida(s) e ${totalCoinsCollected} moedas coletadas!`;
        showOverlay(screenVictory);
      }
    }

    // 11. Partículas
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // 12. Câmera suave
    const targetCamX = player.x + player.w / 2 - logicalWidth * 0.4;
    const maxCamX = Math.max(0, mapCols * TILE - logicalWidth);
    cameraX += (Math.max(0, Math.min(maxCamX, targetCamX)) - cameraX) * Math.min(1, dt * 8);
  }

  // ==================== RENDERIZAÇÃO ====================
  function drawBackground() {
    const imgs = Assets.images;
    if (imgs.bg_sky) {
      ctx.drawImage(imgs.bg_sky, 0, 0, logicalWidth, logicalHeight);
    } else {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(0, 0, logicalWidth, logicalHeight);
    }

    // Nuvens em parallax no céu (sem linhas de corte)
    if (imgs.bg_clouds) {
      const cw = 320;
      const offset = -(cameraX * 0.15) % cw;
      for (let x = offset - cw; x < logicalWidth; x += cw) {
        ctx.drawImage(imgs.bg_clouds, Math.floor(x), worldOffsetY + 40, cw + 1, 260);
      }
    }

    // Fundo temático do mundo ancorado na base da tela (sem linhas de corte)
    const bgKey = levelData.theme === "sand" ? "bg_fade_desert" : "bg_fade_trees";
    const bgImg = imgs[bgKey];
    if (bgImg) {
      const bw = 340;
      const offset = -(cameraX * 0.35) % bw;
      for (let x = offset - bw; x < logicalWidth; x += bw) {
        ctx.drawImage(bgImg, Math.floor(x), logicalHeight - 320, bw + 1, 320);
      }
    }
  }

  function drawTiles() {
    const imgs = Assets.images;
    const isSand = levelData.theme === "sand";
    const prefix = isSand ? "sand" : "grass";
    const topImg = imgs[`${prefix}_top`];
    const topLImg = imgs[`${prefix}_top_l`];
    const topRImg = imgs[`${prefix}_top_r`];
    const leftImg = imgs[`${prefix}_l`];
    const rightImg = imgs[`${prefix}_r`];
    const centerImg = imgs[`${prefix}_center`];
    const platL = imgs[`${prefix}_plat_l`];
    const platM = imgs[`${prefix}_plat_m`];
    const platR = imgs[`${prefix}_plat_r`];
    const hazardLiquid = imgs[isSand ? "lava_top" : "water_top"];
    const deepLiquid = imgs[isSand ? "lava" : "water"];

    const startCol = Math.max(0, Math.floor(cameraX / TILE));
    const endCol = Math.min(mapCols - 1, Math.ceil((cameraX + logicalWidth) / TILE));
    const extraBottomPx = Math.max(0, logicalHeight - worldOffsetY - LOGICAL_HEIGHT);
    const extraRows = Math.ceil(extraBottomPx / TILE);

    // 1º: Desenha água (Mundo 1) ou lava/areia líquida (Mundo 2) dentro do buraco,
    // bem abaixo da linha do chão e sem sobrepor blocos vizinhos.
    if (hazardLiquid) {
      const waveY = Math.sin(animTime * 1.5) * 1.2;
      for (let c = startCol; c <= endCol; c++) {
        if (grid[ROWS - 1][c] === ".") {
          const dx = Math.floor(c * TILE - cameraX);
          const nextDx = Math.floor((c + 1) * TILE - cameraX);
          const colW = nextDx - dx;
          const topY = (ROWS - 1) * TILE + 14 + waveY;
          ctx.drawImage(hazardLiquid, dx, topY, colW, TILE - 12);
          if (deepLiquid) {
            for (let er = 1; er <= extraRows; er++) {
              ctx.drawImage(deepLiquid, dx, (ROWS - 1 + er) * TILE, colW, TILE + 1);
            }
          }
        }
      }
    }

    // 2º: Desenha os blocos sólidos e plataformas por cima
    for (let r = 0; r < ROWS + extraRows; r++) {
      const sampleRow = r < ROWS ? r : ROWS - 1;
      for (let c = startCol; c <= endCol; c++) {
        const ch = grid[sampleRow][c];
        if (ch === "." || (r >= ROWS && ch !== "#")) continue;
        const dx = Math.floor(c * TILE - cameraX);
        const dy = r * TILE;

        if (ch === "#") {
          const hasAbove = r > 0 && grid[Math.min(r - 1, ROWS - 1)][c] === "#";
          const hasLeft = c > 0 && grid[sampleRow][c - 1] === "#";
          const hasRight = c < mapCols - 1 && grid[sampleRow][c + 1] === "#";
          let img = centerImg;
          if (!hasAbove) {
            if (!hasLeft && hasRight) img = topLImg || topImg;
            else if (hasLeft && !hasRight) img = topRImg || topImg;
            else img = topImg;
          } else {
            if (!hasLeft && hasRight) img = leftImg || centerImg;
            else if (hasLeft && !hasRight) img = rightImg || centerImg;
          }
          if (img) ctx.drawImage(img, dx, dy, TILE + 1, TILE + 1);
        } else if (ch === "=") {
          const leftSame = c > 0 && grid[sampleRow][c - 1] === "=";
          const rightSame = c < mapCols - 1 && grid[sampleRow][c + 1] === "=";
          let img = platM;
          if (!leftSame && rightSame) img = platL;
          else if (leftSame && !rightSame) img = platR;
          if (img) ctx.drawImage(img, dx, dy, TILE + 1, TILE);
        }
      }
    }
  }

  function drawOutlinedText(text, x, y, fill, align = "left", font = "bold 20px Segoe UI, sans-serif") {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1e293b";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  function drawHUD() {
    const imgs = Assets.images;

    ctx.save();
    // Canto superior esquerdo: 10 moedas + indicador de escudo (sem borda branca, ícones maiores)
    if (imgs.coin_a) {
      ctx.drawImage(imgs.coin_a, 16, 10, 44, 44);
    }
    drawOutlinedText(`${levelCoins}/${levelTotalCoins}`, 66, 40, "#ffffff", "left", "900 24px Segoe UI, sans-serif");

    if (player.hasShield) {
      if (imgs.star) ctx.drawImage(imgs.star, 18, 58, 28, 28);
      drawOutlinedText("ESCUDO ATIVO", 52, 78, "#38bdf8", "left", "bold 15px Segoe UI, sans-serif");
    }

    // Centro superior (embaixo do botão Menu): Timer de 60s
    const secs = Math.ceil(timeLeft);
    drawOutlinedText(
      `⏱ ${secs}s`,
      logicalWidth / 2,
      62,
      secs <= 15 ? "#fca5a5" : "#ffffff",
      "center",
      "900 20px Segoe UI, sans-serif"
    );

    // Canto superior direito: 3 corações (sem borda branca, maiores)
    for (let i = 0; i < 3; i++) {
      if (imgs.heart) {
        ctx.save();
        ctx.globalAlpha = i < hp ? 1 : 0.25;
        ctx.drawImage(imgs.heart, logicalWidth - 142 + i * 40, 12, 38, 38);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!levelData) return;

    ctx.save();
    ctx.scale(viewScale, viewScale);

    drawBackground();

    ctx.save();
    ctx.translate(0, worldOffsetY);

    const imgs = Assets.images;

    // Decorações de fundo (incluindo tochas animadas)
    for (const deco of decorations) {
      let img = imgs[deco.type];
      if (deco.type === "torch") {
        img = Math.floor(animTime * 6) % 2 === 0 ? imgs.torch_on_a : imgs.torch_on_b;
      }
      if (img) {
        ctx.drawImage(img, Math.round(deco.x - cameraX), deco.y, TILE, TILE);
      }
    }

    drawTiles();

    // Plataformas móveis (desenhadas com blocos inteiros sem esticar)
    const pPrefix = levelData.theme === "sand" ? "sand" : "grass";
    const mPlatL = imgs[`${pPrefix}_plat_l`];
    const mPlatM = imgs[`${pPrefix}_plat_m`];
    const mPlatR = imgs[`${pPrefix}_plat_r`];
    for (const plat of movingPlatforms) {
      const dx = Math.round(plat.x - cameraX);
      const dy = Math.round(plat.y);
      const count = plat.tiles || 3;
      for (let i = 0; i < count; i++) {
        const img = i === 0 ? mPlatL : i === count - 1 ? mPlatR : mPlatM;
        if (img) {
          ctx.drawImage(img, dx + i * TILE, dy, i < count - 1 ? TILE + 1 : TILE, TILE);
        }
      }
    }

    // Espinhos
    for (const sp of spikes) {
      if (imgs.spikes) {
        ctx.drawImage(imgs.spikes, Math.round(sp.tileX - cameraX), sp.tileY, TILE, TILE);
      }
    }

    // Moedas (rotação mais lenta e suave)
    const coinFrame = Math.floor(animTime * 2.2) % 2 === 0 ? imgs.coin_a : imgs.coin_b;
    for (const coin of coins) {
      if (coin.collected) continue;
      const bob = Math.sin(animTime * 4 + coin.x * 0.05) * 3;
      if (coinFrame) {
        ctx.drawImage(coinFrame, Math.round(coin.x - cameraX - 18), Math.round(coin.y - 18 + bob), 36, 36);
      }
    }

    // Escudos (Estrela)
    for (const sh of shields) {
      if (sh.collected) continue;
      const bob = Math.sin(animTime * 5 + sh.x) * 4;
      if (imgs.star) {
        ctx.drawImage(imgs.star, Math.round(sh.x - cameraX - 20), Math.round(sh.y - 20 + bob), 40, 40);
      }
    }

    // Bandeira de saída (1 bloco mais alta) + Portal logo após a bandeira
    if (goal) {
      const flagPrefix = levelData.theme === "sand" ? "flag_yellow" : "flag_green";
      const flagImg = Math.floor(animTime * 4) % 2 === 0 ? imgs[`${flagPrefix}_a`] : imgs[`${flagPrefix}_b`];
      const flagX = Math.round(goal.tileX - cameraX);
      // Mastro estendido
      ctx.fillStyle = "#475569";
      ctx.fillRect(flagX + 8, goal.tileY - TILE + 12, 5, TILE * 2 - 12);
      if (flagImg) {
        ctx.drawImage(flagImg, flagX, goal.tileY - TILE - 8, TILE, TILE + 8);
      }

      // Portal brilhante depois da bandeira (decorativo de chegada)
      const portalX = Math.round(goal.tileX + TILE * 1.6 - cameraX);
      const portalY = goal.tileY + 6;
      ctx.save();
      const pulse = 1 + Math.sin(animTime * 4) * 0.08;
      ctx.translate(portalX, portalY);
      ctx.scale(pulse, pulse);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.35, "#38bdf8");
      grad.addColorStop(0.75, "#8b5cf6");
      grad.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 24, animTime * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Inimigos
    const enemyFrame = Math.floor(animTime * 6) % 2 === 0 ? "a" : "b";
    for (const en of enemies) {
      const img = imgs[`${en.type}_${enemyFrame}`];
      const dx = Math.round(en.x - cameraX);
      const dy = Math.round(en.y);
      if (img) {
        ctx.save();
        ctx.translate(dx + en.w / 2, dy + en.h / 2);
        // Sprites da Kenney olham para a esquerda por padrão
        if (en.dir > 0) ctx.scale(-1, 1);
        ctx.drawImage(img, -22, -26, 44, 44);
        ctx.restore();
      }
    }

    // Projéteis dos inimigos
    for (const pr of projectiles) {
      const px = Math.round(pr.x - cameraX);
      const py = Math.round(pr.y);
      if (imgs.fireball) {
        ctx.save();
        ctx.translate(px + pr.w / 2, py + pr.h / 2);
        ctx.rotate(animTime * 10 * Math.sign(pr.vx));
        ctx.drawImage(imgs.fireball, -14, -14, 28, 28);
        ctx.restore();
      } else {
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(px + pr.w / 2, py + pr.h / 2, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Jogador
    if (!(player.invulnTimer > 0 && Math.floor(animTime * 16) % 2 === 0)) {
      let state = "front";
      if (!player.onGround) state = "jump";
      else if (Math.abs(player.vx) > 10) state = Math.floor(player.walkTimer) % 2 === 0 ? "walk_a" : "walk_b";

      const pImg = imgs[`char_${selectedChar}_${state}`];
      const px = Math.round(player.x - cameraX);
      const py = Math.round(player.y);

      if (player.hasShield) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px + player.w / 2, py + player.h / 2, 26, 0, Math.PI * 2);
        ctx.stroke();
        if (imgs.star) {
          const sx = px + player.w / 2 + Math.cos(animTime * 4) * 24 - 9;
          const sy = py + player.h / 2 + Math.sin(animTime * 4) * 24 - 9;
          ctx.drawImage(imgs.star, sx, sy, 18, 18);
        }
        ctx.restore();
      }

      if (pImg) {
        ctx.save();
        ctx.translate(px + player.w / 2, py + player.h / 2);
        if (player.facing < 0) ctx.scale(-1, 1);
        ctx.drawImage(pImg, -27, -34, 54, 54);
        ctx.restore();
      }
    }

    // Partículas
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - cameraX), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore(); // Fim do worldOffsetY

    drawHUD();
    ctx.restore();
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.033, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Inicializa assets e carrega a primeira fase como prévia ao fundo do menu
  Assets.loadAll().then(() => {
    loadLevel(0);
    requestAnimationFrame(loop);
  });
})();
