import { SideRoomDefinition } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const GROUND_Y = 530; // Linha de chão alinhada ao piso dos cenários ilustrados (~88% da tela)

export const ROOMS: SideRoomDefinition[] = [
  // ==========================================================================
  // SALA 1: DORMITÓRIO INFANTIL (1067x600 — proporção exata 16:9)
  // ==========================================================================
  {
    id: 0,
    name: 'Sala 1: Dormitório Infantil',
    subtitle: 'Madrugada · 02:14',
    width: 1067,
    floorStyle: 'wood',
    wallStyle: 'dormitory',
    ambientDarkness: 0.56,
    spawnX: 150,
    spawnFacing: 'right',
    props: [
      { id: 'win_d1', kind: 'window_tall', x: 266, y: 82, w: 136, h: 245 },
      { id: 'win_d2', kind: 'window_tall', x: 620, y: 82, w: 136, h: 245 },
      { id: 'bed_p', kind: 'bed_player', x: 18, y: 416, w: 112, h: 114 },
      // Mesa de cabeceira com desenho e vela ao lado da cama da protagonista
      { id: 'night', kind: 'nightstand', x: 132, y: 468, w: 46, h: 62 },
      // Escada de madeira apoiada no armário alto
      { id: 'ladder_d', kind: 'ladder', x: 434, y: 344, w: 32, h: 186 },
      // Armário de apoio entre as janelas para praticar esconderijo (Shift)
      { id: 'ward_d', kind: 'wardrobe', x: 468, y: 344, w: 86, h: 186, isHidingSpot: true },
      { id: 'bed_e', kind: 'bed_empty', x: 545, y: 416, w: 112, h: 114 },
      { id: 'teddy_p', kind: 'teddy', x: 836, y: 472, w: 48, h: 58 },
      { id: 'door_1_out', kind: 'door_wood', x: 912, y: 278, w: 118, h: 252 },
    ],
    climbZones: [{ id: 'climb_d1', x: 434, w: 32, topY: 344, bottomY: GROUND_Y }],
    platforms: [
      { x: 18, w: 112, topY: 474 }, // cama 1
      { x: 436, w: 118, topY: 344 }, // topo do armário / escada
      { x: 545, w: 112, topY: 474 }, // cama vazia
    ],
    creakZones: [{ x1: 400, x2: 436 }],
    lights: [
      { x: 334, y: 185, radius: 220, color: 'rgba(148, 197, 255, 0.24)', moonbeam: true },
      { x: 688, y: 185, radius: 210, color: 'rgba(148, 197, 255, 0.22)', moonbeam: true },
      { x: 156, y: 454, radius: 108, color: 'rgba(251, 191, 36, 0.28)', flicker: true },
    ],
    interactives: [
      {
        id: 'nightstand_drawing',
        x: 155,
        y: 446,
        radius: 56,
        prompt: 'Examinar mesa de cabeceira',
        sparkleColor: '#FACC15',
      },
      {
        id: 'bed_empty_check',
        x: 590,
        y: 412,
        radius: 66,
        prompt: 'Examinar cama vazia',
      },
      {
        id: 'teddy_bear',
        x: 860,
        y: 462,
        radius: 54,
        prompt: 'Vasculhar ursinho de pelúcia',
        sparkleColor: '#F3D27A',
      },
      {
        id: 'door_bedroom_exit',
        x: 970,
        y: 350,
        radius: 64,
        prompt: 'Abrir porta do dormitório',
        sparkleColor: '#EAB308',
      },
    ],
  },

  // ==========================================================================
  // SALA 2: CORREDOR PRINCIPAL (1350x600 — pilares emendados sem distorção)
  // ==========================================================================
  {
    id: 1,
    name: 'Sala 2: Corredor Principal',
    subtitle: 'Ala Norte · Furtividade',
    width: 1350,
    floorStyle: 'carpet_wood',
    wallStyle: 'corridor',
    ambientDarkness: 0.62,
    spawnX: 98,
    spawnFacing: 'right',
    props: [
      { id: 'door_2_in', kind: 'door_wood', x: 6, y: 278, w: 90, h: 252 },
      { id: 'win_c1', kind: 'window_tall', x: 332, y: 92, w: 108, h: 242 },
      { id: 'win_c2', kind: 'window_tall', x: 604, y: 92, w: 108, h: 242 },
      { id: 'win_c3', kind: 'window_tall', x: 926, y: 92, w: 108, h: 242 },
      { id: 'port1', kind: 'portrait_wall', x: 214, y: 110, w: 78, h: 120 },
      { id: 'port2', kind: 'portrait_wall', x: 726, y: 110, w: 78, h: 120 },
      { id: 'port3', kind: 'portrait_wall', x: 1054, y: 110, w: 78, h: 120 },
      // Esconderijos & superfícies escaláveis no corredor
      { id: 'hide_w1', kind: 'wardrobe', x: 230, y: 342, w: 88, h: 188, isHidingSpot: true },
      { id: 'hide_c1', kind: 'crates', x: 472, y: 422, w: 96, h: 108, isHidingSpot: true },
      { id: 'hide_s1', kind: 'shadow_alcove', x: 735, y: 342, w: 88, h: 188, isHidingSpot: true },
      { id: 'ladder_c2', kind: 'ladder', x: 904, y: 342, w: 32, h: 188 },
      { id: 'hide_w2', kind: 'wardrobe', x: 938, y: 342, w: 88, h: 188, isHidingSpot: true },
      { id: 'hide_c2', kind: 'crates', x: 1126, y: 422, w: 92, h: 108, isHidingSpot: true },
      { id: 'door_2_out', kind: 'door_wood', x: 1252, y: 278, w: 94, h: 252 },
    ],
    climbZones: [
      { id: 'climb_c_crates1', x: 472, w: 96, topY: 422, bottomY: GROUND_Y },
      { id: 'climb_c_ladder', x: 904, w: 32, topY: 342, bottomY: GROUND_Y },
      { id: 'climb_c_crates2', x: 1126, w: 92, topY: 422, bottomY: GROUND_Y },
    ],
    platforms: [
      { x: 472, w: 96, topY: 422 }, // topo das caixas 1
      { x: 906, w: 120, topY: 342 }, // topo do armário 2 (acima da lanterna!)
      { x: 1126, w: 92, topY: 422 }, // topo das caixas 2
    ],
    creakZones: [
      { x1: 356, x2: 438 },
      { x1: 836, x2: 896 },
    ],
    lights: [
      { x: 386, y: 175, radius: 190, color: 'rgba(148, 197, 255, 0.2)', moonbeam: true },
      { x: 658, y: 175, radius: 190, color: 'rgba(148, 197, 255, 0.2)', moonbeam: true },
      { x: 980, y: 175, radius: 190, color: 'rgba(148, 197, 255, 0.2)', moonbeam: true },
    ],
    interactives: [
      {
        id: 'corridor_portrait',
        x: 248,
        y: 256,
        radius: 62,
        prompt: 'Observar retratos antigos',
        oneTime: true,
      },
      {
        id: 'door_hall_to_office',
        x: 1285,
        y: 350,
        radius: 64,
        prompt: 'Entrar na Secretaria',
        sparkleColor: '#EAB308',
      },
    ],
    caretaker: {
      x: 980,
      facing: 'left',
      minX: 345,
      maxX: 1205,
      speed: 98,
    },
  },

  // ==========================================================================
  // SALA 3: ESCRITÓRIO DA DIRETORA (1160x600)
  // ==========================================================================
  {
    id: 2,
    name: 'Sala 3: Escritório da Diretora',
    subtitle: 'Secretaria · Segredos',
    width: 1160,
    floorStyle: 'carpet_wood',
    wallStyle: 'office',
    ambientDarkness: 0.54,
    spawnX: 112,
    spawnFacing: 'right',
    props: [
      { id: 'door_3_in', kind: 'door_wood', x: 26, y: 278, w: 90, h: 252 },
      { id: 'desk_dir', kind: 'desk', x: 392, y: 394, w: 295, h: 136 },
      // Chave Mestra repousando sobre o lado direito da escrivaninha
      { id: 'key_rack', kind: 'key_board', x: 584, y: 422, w: 42, h: 20 },
      // Escada de biblioteca apoiada na estante alta de mogno
      { id: 'ladder_o1', kind: 'ladder', x: 716, y: 248, w: 34, h: 282 },
      { id: 'win_o1', kind: 'window_tall', x: 836, y: 92, w: 174, h: 290 },
      { id: 'door_3_out', kind: 'door_wood', x: 1054, y: 278, w: 88, h: 252 },
    ],
    climbZones: [{ id: 'climb_o1', x: 716, w: 34, topY: 248, bottomY: GROUND_Y }],
    platforms: [{ x: 714, w: 38, topY: 248 }],
    creakZones: [],
    lights: [
      { x: 428, y: 356, radius: 190, color: 'rgba(251, 191, 36, 0.34)', flicker: true },
      { x: 560, y: 385, radius: 145, color: 'rgba(251, 191, 36, 0.2)', flicker: true },
      { x: 922, y: 195, radius: 225, color: 'rgba(148, 197, 255, 0.24)', moonbeam: true },
    ],
    interactives: [
      {
        id: 'adoption_dossier',
        x: 492,
        y: 414,
        radius: 92,
        prompt: 'Ler pasta "ADOÇÃO URGENTE"',
        sparkleColor: '#EF4444',
      },
      {
        id: 'courtyard_keys',
        x: 604,
        y: 416,
        radius: 92,
        prompt: 'Pegar Chave Mestra do Pátio',
        sparkleColor: '#FACC15',
      },
      {
        id: 'door_office_to_lobby',
        x: 1096,
        y: 350,
        radius: 64,
        prompt: 'Seguir para o Saguão',
        sparkleColor: '#EAB308',
      },
    ],
  },

  // ==========================================================================
  // SALA 4: SAGUÃO & PORTÃO PRINCIPAL (1067x600 — portão no arco central)
  // ==========================================================================
  {
    id: 3,
    name: 'Sala 4: Saguão & Portão Principal',
    subtitle: 'Tempestade · A Fuga',
    width: 1067,
    floorStyle: 'marble',
    wallStyle: 'foyer',
    ambientDarkness: 0.5,
    spawnX: 98,
    spawnFacing: 'right',
    props: [
      { id: 'door_4_in', kind: 'door_wood', x: 30, y: 278, w: 94, h: 252 },
      { id: 'sg_1', kind: 'stained_glass', x: 272, y: 148, w: 94, h: 246 },
      { id: 'main_gate', kind: 'iron_gate', x: 468, y: 306, w: 128, h: 224 },
      { id: 'sg_2', kind: 'stained_glass', x: 694, y: 148, w: 94, h: 246 },
    ],
    // Rampa suave da escadaria de pedra à direita (requer pular na rampa ou escalar com ▲/▼)
    climbZones: [{ id: 'climb_foyer_stairs', x: 708, w: 280, topY: 368, bottomY: GROUND_Y }],
    platforms: [{ x: 940, w: 127, topY: 368 }],
    ramps: [{ x1: 708, y1: 522, x2: 944, y2: 368 }],
    creakZones: [],
    lights: [
      { x: 138, y: 375, radius: 110, color: 'rgba(251, 191, 36, 0.24)', flicker: true },
      { x: 318, y: 235, radius: 195, color: 'rgba(125, 185, 255, 0.28)', moonbeam: true },
      { x: 532, y: 185, radius: 170, color: 'rgba(125, 185, 255, 0.22)' },
      { x: 532, y: 410, radius: 185, color: 'rgba(148, 197, 255, 0.28)' },
      { x: 650, y: 375, radius: 110, color: 'rgba(251, 191, 36, 0.24)', flicker: true },
      { x: 740, y: 235, radius: 195, color: 'rgba(125, 185, 255, 0.28)', moonbeam: true },
      { x: 1005, y: 465, radius: 95, color: 'rgba(251, 191, 36, 0.16)', flicker: true },
    ],
    interactives: [
      {
        id: 'stained_glass_inspect',
        x: 318,
        y: 375,
        radius: 75,
        prompt: 'Observar vitrais sob a chuva',
        oneTime: true,
      },
      {
        id: 'final_iron_gate',
        x: 532,
        y: 372,
        triggerY: GROUND_Y,
        maxYDist: 65,
        radius: 84,
        prompt: 'Destrancar Portão Principal',
        sparkleColor: '#FACC15',
      },
      {
        id: 'door_foyer_to_kitchen',
        x: 1005,
        y: 458,
        triggerY: GROUND_Y,
        maxYDist: 52,
        radius: 62,
        prompt: 'Seguir reto para a Cozinha',
        sparkleColor: '#FBBF24',
      },
      {
        id: 'door_foyer_to_infirmary',
        x: 992,
        y: 288,
        triggerY: 368,
        maxYDist: 56,
        radius: 66,
        prompt: 'Subir para a Enfermaria',
        sparkleColor: '#38BDF8',
      },
    ],
  },

  // ==========================================================================
  // SALA 5: COZINHA DO ORFANATO (832x600 — proporção ajustada à protagonista)
  // ==========================================================================
  {
    id: 4,
    name: 'Sala 5: Cozinha do Orfanato',
    subtitle: 'Despensa · Provisões',
    width: 832,
    floorStyle: 'kitchen_tile',
    wallStyle: 'kitchen',
    ambientDarkness: 0.44,
    spawnX: 98,
    spawnFacing: 'right',
    props: [
      { id: 'door_k_back', kind: 'door_wood', x: 20, y: 310, w: 112, h: 220 },
      { id: 'stove_k', kind: 'kitchen_stove', x: 174, y: 406, w: 102, h: 124 },
      { id: 'win_k1', kind: 'window_tall', x: 304, y: 175, w: 98, h: 182 },
      { id: 'table_k', kind: 'kitchen_table', x: 376, y: 410, w: 232, h: 120 },
      { id: 'pantry_k', kind: 'pantry_shelf', x: 614, y: 208, w: 208, h: 322 },
    ],
    climbZones: [],
    platforms: [{ x: 376, w: 232, topY: 410 }],
    creakZones: [],
    lights: [
      { x: 222, y: 458, radius: 145, color: 'rgba(251, 146, 60, 0.34)', flicker: true },
      { x: 354, y: 270, radius: 195, color: 'rgba(148, 197, 255, 0.24)', moonbeam: true },
      { x: 465, y: 395, radius: 140, color: 'rgba(251, 191, 36, 0.16)' },
      { x: 655, y: 395, radius: 130, color: 'rgba(251, 191, 36, 0.14)' },
    ],
    interactives: [
      {
        id: 'door_kitchen_to_foyer',
        x: 84,
        y: 375,
        triggerY: GROUND_Y,
        maxYDist: 56,
        radius: 66,
        prompt: 'Voltar ao Saguão',
      },
      {
        id: 'kitchen_stove_inspect',
        x: 224,
        y: 422,
        radius: 62,
        prompt: 'Observar fogão a lenha',
        oneTime: true,
      },
      {
        id: 'kitchen_bread',
        x: 446,
        y: 392,
        radius: 76,
        prompt: 'Pegar 3 Pães na mesa',
        sparkleColor: '#FBBF24',
      },
      {
        id: 'kitchen_apple',
        x: 642,
        y: 365,
        radius: 76,
        prompt: 'Pegar Maçã Vermelha',
        sparkleColor: '#EF4444',
      },
    ],
  },

  // ==========================================================================
  // SALA 6: ENFERMARIA (832x600 — proporção ajustada à protagonista)
  // ==========================================================================
  {
    id: 5,
    name: 'Sala 6: Enfermaria',
    subtitle: 'Ala Superior · Registros',
    width: 832,
    floorStyle: 'marble',
    wallStyle: 'infirmary',
    ambientDarkness: 0.42,
    spawnX: 102,
    spawnFacing: 'right',
    props: [
      { id: 'door_i_back', kind: 'door_wood', x: 22, y: 310, w: 118, h: 220 },
      { id: 'win_i1', kind: 'window_tall', x: 248, y: 185, w: 86, h: 178 },
      { id: 'win_i2', kind: 'window_tall', x: 368, y: 185, w: 88, h: 178 },
      { id: 'cot_i1', kind: 'infirmary_cot', x: 202, y: 428, w: 238, h: 102 },
      { id: 'med_tbl', kind: 'med_table', x: 454, y: 418, w: 76, h: 112 },
      { id: 'med_cab', kind: 'med_cabinet', x: 538, y: 274, w: 146, h: 256 },
      { id: 'nurse_d', kind: 'nurse_desk', x: 688, y: 432, w: 140, h: 98 },
    ],
    climbZones: [],
    platforms: [{ x: 202, w: 238, topY: 440 }],
    creakZones: [],
    lights: [
      { x: 290, y: 270, radius: 185, color: 'rgba(148, 197, 255, 0.25)', moonbeam: true },
      { x: 412, y: 270, radius: 185, color: 'rgba(148, 197, 255, 0.23)', moonbeam: true },
      { x: 492, y: 415, radius: 115, color: 'rgba(125, 211, 252, 0.14)' },
      { x: 716, y: 388, radius: 155, color: 'rgba(251, 191, 36, 0.3)', flicker: true },
    ],
    interactives: [
      {
        id: 'door_infirmary_to_foyer',
        x: 92,
        y: 375,
        triggerY: GROUND_Y,
        maxYDist: 56,
        radius: 66,
        prompt: 'Descer de volta ao Saguão',
      },
      {
        id: 'infirmary_supplies',
        x: 490,
        y: 398,
        radius: 76,
        prompt: 'Pegar band-aids e faixas',
        sparkleColor: '#38BDF8',
      },
      {
        id: 'nurse_note',
        x: 758,
        y: 415,
        radius: 92,
        prompt: 'Ler anotação da enfermeira',
        sparkleColor: '#FACC15',
      },
    ],
  },
];
