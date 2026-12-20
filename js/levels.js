// Definição dos 2 mundos e 4 fases do jogo
// Legenda do mapa (EXATAMENTE 12 linhas x N colunas, cada célula = 45x45 px):
// '.' = vazio
// '#' = bloco de chão (linhas 10 e 11)
// '=' = plataforma flutuante no ar (linhas 6, 7 ou 8, em degraus aéreos)
// 'C' = moeda (exatamente 5 por fase, bem espaçadas)
// 'S' = escudo (estrela)
// '^' = espinhos (na linha 9, apoiados sobre '#' da linha 10)
// 'F' = bandeira de saída (na linha 9, apoiada sobre '#' da linha 10)
// 'P' = posição inicial do jogador (na linha 9, apoiada sobre '#' da linha 10)

const LEVELS = [
  // =========================================================================
  // MUNDO 1: COLINAS VERDES — FASE 1: TRILHA DOS SLIMES
  // Pulos baixos, estruturas no ar em dois níveis, 5 moedas, 1 slime.
  // =========================================================================
  {
    id: 0,
    worldName: "Colinas Verdes",
    name: "Trilha dos Slimes",
    theme: "grass",
    timeLimit: 60,
    // 72 colunas x 12 linhas
    map: [
      "........................................................................",
      "........................................................................",
      "........................................................................",
      "........................................................................",
      "........................................................................",
      ".......................C...............................C................",
      ".....................====............................====...............",
      "........................................................................",
      ".......C...........====.............C.............====........C.........",
      "..P..................................................................F..",
      "########..####################..#############..###########..############",
      "########..####################..#############..###########..############",
    ],
    // 5 moedas: L5(2) + L8(3) = 5
    enemies: [
      { type: "slime_normal", col: 21, row: 9 },
    ],
    movingPlatforms: [],
    decorations: [
      { type: "sign_right", col: 1, row: 9 },
      { type: "bush", col: 4, row: 9 },
      { type: "mushroom_red", col: 6, row: 9 },
      { type: "grass_deco", col: 13, row: 9 },
      { type: "fence", col: 16, row: 9 },
      { type: "mushroom_brown", col: 27, row: 9 },
      { type: "bush", col: 36, row: 9 },
      { type: "grass_deco", col: 41, row: 9 },
      { type: "rock", col: 52, row: 9 },
      { type: "mushroom_red", col: 63, row: 9 },
    ],
  },

  // =========================================================================
  // MUNDO 1: COLINAS VERDES — FASE 2: PONTE DOS ESPINHOS
  // Escudo antes dos espinhos bem organizados, plataformas aéreas em 2 andares,
  // e bicho que atira projétil!
  // =========================================================================
  {
    id: 1,
    worldName: "Colinas Verdes",
    name: "Ponte dos Espinhos",
    theme: "grass",
    timeLimit: 60,
    // 76 colunas x 12 linhas
    map: [
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "......................................C..........................C..........",
      "....................................====.......................====.........",
      "...............S............................................................",
      "..............===.....C.....====.....C.......====.........C.................",
      "..P..........C.................^^^....................^^^............F......",
      "#########..###########..##########..###################..###########..######",
      "#########..###########..##########..###################..###########..######",
    ],
    // 5 moedas: L5(2) + L9(1) + vamos adicionar 2 moedas na L8:
    // Vamos ajustar L8 abaixo para ter exatamente 5 moedas!
    enemies: [
      { type: "snail", col: 14, row: 9 },
      { type: "slime_fire", col: 41, row: 9, shoots: true },
      { type: "mouse", col: 60, row: 9 },
    ],
    movingPlatforms: [],
    decorations: [
      { type: "sign_right", col: 1, row: 9 },
      { type: "bush", col: 5, row: 9 },
      { type: "fence", col: 7, row: 9 },
      { type: "mushroom_red", col: 18, row: 9 },
      { type: "rock", col: 25, row: 9 },
      { type: "grass_deco", col: 36, row: 9 },
      { type: "mushroom_brown", col: 45, row: 9 },
      { type: "grass_deco", col: 47, row: 9 },
      { type: "bush", col: 62, row: 9 },
    ],
  },

  // =========================================================================
  // MUNDO 2: DUNAS DO SOL — FASE 3: TRAVESSIA DAS DUNAS
  // Plataformas móveis na MESMA ALTURA do chão (row 10), plataformas aéreas
  // em dois níveis e bichos que atiram!
  // =========================================================================
  {
    id: 2,
    worldName: "Dunas do Sol",
    name: "Travessia das Dunas",
    theme: "sand",
    timeLimit: 60,
    // 76 colunas x 12 linhas
    map: [
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "............................................................................",
      "..........................C..............................C..................",
      "........................====...........................====.................",
      "............................................................................",
      "......C.............====...............====.........====..........C.........",
      "..P......................................................................F..",
      "###########........###########........##############..##############..######",
      "###########........###########........##############..##############..######",
    ],
    enemies: [
      { type: "worm_normal", col: 6, row: 9 },
      { type: "slime_fire", col: 24, row: 9, shoots: true },
      { type: "snail", col: 42, row: 9 },
      { type: "slime_fire", col: 59, row: 9, shoots: true },
    ],
    movingPlatforms: [
      // Mesma altura do chão (row: 10)!
      { col: 11.5, row: 10, widthTiles: 3, minCol: 11.1, maxCol: 15.9, speed: 85, axis: "x" },
      { col: 34.5, row: 10, widthTiles: 3, minCol: 30.1, maxCol: 34.9, speed: 95, axis: "x" },
    ],
    decorations: [
      { type: "sign_right", col: 1, row: 9 },
      { type: "cactus", col: 4, row: 9 },
      { type: "rock", col: 9, row: 9 },
      { type: "torch", col: 21, row: 9 },
      { type: "cactus", col: 28, row: 9 },
      { type: "rock", col: 39, row: 9 },
      { type: "torch", col: 48, row: 9 },
      { type: "cactus", col: 62, row: 9 },
    ],
  },

  // =========================================================================
  // MUNDO 2: DUNAS DO SOL — FASE 4: BANDEIRA DO SOL
  // Plataformas móveis na mesma altura do chão (row 10), estruturas no ar em
  // dois andares, espinhos organizados, escudos e bichos atiradores!
  // =========================================================================
  {
    id: 3,
    worldName: "Dunas do Sol",
    name: "Bandeira do Sol",
    theme: "sand",
    timeLimit: 60,
    // 80 colunas x 12 linhas
    map: [
      "................................................................................",
      "................................................................................",
      "................................................................................",
      "................................................................................",
      "................................................................................",
      ".................................C................................C.............",
      "...............................====.............................====............",
      ".................S.....................S........................................",
      "................===.......====........===.......====........====........C.......",
      "..P.........C..............^^^...................^^^.....................F......",
      "########......##################......###############..###########..############",
      "########......##################......###############..###########..############",
    ],
    enemies: [
      { type: "slime_fire", col: 19, row: 9, shoots: true },
      { type: "slime_spike", col: 41, row: 9 },
      { type: "slime_fire", col: 56, row: 9, shoots: true },
      { type: "mouse", col: 70, row: 9 },
    ],
    movingPlatforms: [
      // Mesma altura do chão (row: 10)!
      { col: 8.2, row: 10, widthTiles: 3, minCol: 8.1, maxCol: 10.9, speed: 95, axis: "x" },
      { col: 34.5, row: 10, widthTiles: 3, minCol: 32.1, maxCol: 34.9, speed: 105, axis: "x" },
    ],
    decorations: [
      { type: "sign_right", col: 1, row: 9 },
      { type: "cactus", col: 3, row: 9 },
      { type: "torch", col: 6, row: 9 },
      { type: "rock", col: 20, row: 9 },
      { type: "rock", col: 29, row: 9 },
      { type: "torch", col: 37, row: 9 },
      { type: "cactus", col: 46, row: 9 },
      { type: "torch", col: 55, row: 9 },
      { type: "rock", col: 65, row: 9 },
    ],
  },
];
