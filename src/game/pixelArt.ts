import {
  ExternalAssetOverrides,
  Facing,
  GraphicsMode,
  PlayerPose,
  PortraitMood,
  SideProp,
  SideRoomDefinition,
} from './types';
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y } from './rooms';

// ============================================================================
// GDD EXTERNAL ASSETS HOOK (MODO ALTO OVERRIDE + GRACEFUL FALLBACK)
// ============================================================================
export const ASSETS: ExternalAssetOverrides = {
  portraitIdle: '',
  walkFrames: [],
  bgRooms: [
    '/src/assets/images/bg_dormitory_room_1797003851720.jpg',
    '/src/assets/images/bg_corridor_hallway_1797003851971.jpg',
    '/src/assets/images/bg_headmistress_office_1797003853326.jpg',
    '/src/assets/images/bg_foyer_storm_1797003853558.jpg',
    '/src/assets/images/bg_orphanage_kitchen_1797013105730.jpg',
    '/src/assets/images/bg_orphanage_infirmary_1797013106754.jpg',
  ],
};

const loadedExternalImages = new Map<string, HTMLImageElement>();

export function preloadExternalAssets(overrides: ExternalAssetOverrides = ASSETS): void {
  const urls: string[] = [];
  if (overrides.portraitIdle) urls.push(overrides.portraitIdle);
  if (overrides.walkFrames) urls.push(...overrides.walkFrames.filter(Boolean));
  if (overrides.bgRooms) urls.push(...overrides.bgRooms.filter(Boolean));

  urls.forEach((url) => {
    if (loadedExternalImages.has(url)) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    img.onload = () => {
      loadedExternalImages.set(url, img);
    };
  });
}

export function getLoadedRoomBackdrop(roomId: number, mode: GraphicsMode): HTMLImageElement | null {
  if (mode !== 'high') return null;
  const url = ASSETS.bgRooms?.[roomId];
  if (!url) return null;
  const img = loadedExternalImages.get(url);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

// ============================================================================
// PALETA OFICIAL GDD + RAMPS HD PIXEL ART
// ============================================================================
export const PALETTE = {
  skin: '#FFF1E6',
  skinMid: '#F2D8C8',
  skinShadow: '#CFAEA0',
  blush: '#F4B4B4',
  hairLight: '#FFF0B8',
  hair: '#F3D27A',
  hairMid: '#D8AE52',
  hairShadow: '#9A6F26',
  eyesCore: '#FEF9C3',
  eyes: '#FACC15',
  eyesDeep: '#CA8A04',
  dressLight: '#B92B32',
  dress: '#8B1E24',
  dressShadow: '#580F14',
  dressDeep: '#33080B',
  laceLight: '#475569',
  lace: '#1E293B',
  laceDark: '#090D16',
  talismanOff: '#475569',
  talismanRim: '#94A3B8',
  talismanOn: '#EAB308',
  talismanGlow: '#FEF08A',
  caretakerSuit: '#1E293B',
  caretakerDark: '#0F172A',
  caretakerLight: '#334155',
  brass: '#D97706',
  brassLight: '#FBBF24',
  lanternGlow: '#FEF08A',
  woodLight: '#523C32',
  wood: '#3F2E26',
  woodDark: '#2A1D17',
  woodDeep: '#18100C',
  wallTop: '#263347',
  wall: '#1E293B',
  wallDark: '#0F172A',
  shadow: '#090D16',
  carpet: '#5B1620',
  carpetTrim: '#9F6B30',
  marbleLight: '#283244',
  marbleDark: '#192130',
};

// ============================================================================
// MODO BAIXO (8-BIT / MATRIZES DE CARACTERES 16x24)
// ============================================================================
const CHAR_PALETTE: Record<string, string> = {
  '.': '',
  H: PALETTE.hair, // #F3D27A
  h: PALETTE.hairShadow,
  S: PALETTE.skin, // #FFF1E6
  s: PALETTE.skinShadow,
  E: PALETTE.eyes, // #FACC15
  D: PALETTE.dress, // #8B1E24
  d: PALETTE.dressShadow,
  B: '#0B0F19', // laço / renda / sapatos
  L: PALETTE.lace, // #1E293B
  T: PALETTE.talismanOff,
  G: PALETTE.talismanOn,
  C: PALETTE.caretakerSuit,
  c: PALETTE.caretakerDark,
  Y: PALETTE.lanternGlow,
  A: PALETTE.brass,
  W: '#CBD5E1',
};

// Matrizes 16x24 da Protagonista em Perfil Lateral (Modo Baixo - voltada p/ direita)
const PLAYER_8BIT_SIDE_STAND: string[] = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '..BBHHHHHHHHH...',
  '..BBhHHHHHHHH...',
  '...BhHHHHHHSS...',
  '...BHHHHHSEES...',
  '....hHHHHSSSS...',
  '....hHHHBBBB....',
  '....hHHBBTB.....',
  '.....hDDDDDB....',
  '.....DDDDDDB....',
  '.....DdDDDDB....',
  '.....dSDDDDD....',
  '....BDDDDDDDB...',
  '....DDDDDDDDD...',
  '...BDDDDDDDDDB..',
  '...BddBBBBBddB..',
  '......LL..LL....',
  '......LL..LL....',
  '......LL..LL....',
  '......BB..BB....',
  '......BBB.BBB...',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_WALK: string[] = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '..BBHHHHHHHHH...',
  '..BBhHHHHHHHH...',
  '...BhHHHHHHSS...',
  '...BHHHHHSEES...',
  '....hHHHHSSSS...',
  '....hHHHBBBB....',
  '....hHHBBTB.....',
  '.....hDDDDDB....',
  '....dDDDDDDB....',
  '....SDDDDDDB....',
  '.....dDDDDDD....',
  '....BDDDDDDDB...',
  '....DDDDDDDDD...',
  '...BDDDDDDDDDB..',
  '...BddBBBBBddB..',
  '.....LL....LL...',
  '....LL......LL..',
  '....BB......LL..',
  '....BBB.....BB..',
  '............BBB.',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_CROUCH: string[] = [
  '................',
  '................',
  '................',
  '................',
  '......HHHHHH....',
  '.....HHHHHHHH...',
  '...BBHHHHHHHHH..',
  '...BBhHHHHHHHH..',
  '....BhHHHHHHSS..',
  '....BHHHHHSEES..',
  '.....hHHHHSSSS..',
  '.....hHHHBBBB...',
  '.....BBDDDDDB...',
  '....dDDDDDDDDB..',
  '....SDDDDDDDDB..',
  '...BDDDDDDDDDDB.',
  '...BddBBBBBBBddB',
  '.....LLL..LLL...',
  '.....LL....LL...',
  '.....LL....LL...',
  '.....BB....BB...',
  '.....BBB...BBB..',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_JUMP_UP: string[] = [
  '..BBHHHHHH......',
  '..BBHHHHHHHH....',
  '...BhHHHHHHHH...',
  '...BHHHHHHHSS...',
  '....hHHHHHSEES..',
  '....hHHHHHSSSS..',
  '.....hHHHBBBB...',
  '.....hHHBBTB.S..',
  '......hDDDDDBS..',
  '.....dDDDDDDB...',
  '.....SDDDDDD....',
  '....BDDDDDDDB...',
  '...BDDDDDDDDDB..',
  '...BddBBBBBddB..',
  '.....LL...LL....',
  '....LL.....LL...',
  '....BB.....BB...',
  '....BBB....BBB..',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_JUMP_FALL: string[] = [
  '.BB..HHHHHH.....',
  '.BB.HHHHHHHH....',
  '..BBhHHHHHHHH...',
  '...BHHHHHHHSS...',
  '....hHHHHHSEES..',
  '....hHHHHHSSSS..',
  '.....hHHHBBBB...',
  '..S..hHHBBTB....',
  '..SD.hDDDDDB....',
  '...DDDDDDDDB....',
  '....dDDDDDDDS...',
  '...BDDDDDDDDDB..',
  '..BDDDDDDDDDDDB.',
  '..BddBBBBBBBddB.',
  '.....LL....LL...',
  '.....LL....LL...',
  '.....BB....BB...',
  '.....BBB...BBB..',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_CLIMB_A: string[] = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '..BBHHHHHHHHH...',
  '..BBhHHHHHHHHS..',
  '...BhHHHHHHHSES.',
  '...BHHHHHHHHSSS.',
  '....hHHHHHBBBB..',
  '....hHHHBBBB.dS.',
  '.....hDDDDDDdd..',
  '....SDDDDDDDD...',
  '....dDDDDDDD....',
  '....BDDDDDDDB...',
  '....DDDDDDDDD...',
  '...BDDDDDDDDDB..',
  '...BddBBBBBddB..',
  '.....LL....LL...',
  '.....LL.....BB..',
  '.....LL.....BBB.',
  '.....LL.........',
  '.....BB.........',
  '.....BBB........',
  '................',
  '................',
  '................',
];

const PLAYER_8BIT_SIDE_CLIMB_B: string[] = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '..BBHHHHHHHHH...',
  '..BBhHHHHHHHHS..',
  '...BhHHHHHHHSES.',
  '...BHHHHHHHHSSS.',
  '....hHHHHHBBBB..',
  '....hHHHBBBB....',
  '....SDDDDDDDD...',
  '.....dDDDDDDdS..',
  '.....DDDDDDDD...',
  '....BDDDDDDDB...',
  '....DDDDDDDDD...',
  '...BDDDDDDDDDB..',
  '...BddBBBBBddB..',
  '....LL.....LL...',
  '....BB.....LL...',
  '....BBB....LL...',
  '...........LL...',
  '...........BB...',
  '...........BBB..',
  '................',
  '................',
  '................',
];

const CARETAKER_8BIT_SIDE: string[] = [
  '....cccccc......',
  '...cCCCCCCc.....',
  '...cSSSSSSc.....',
  '...cSSSScSc.....',
  '....cSSSSSc.....',
  '....cWWWWWc.....',
  '...cCCCCCCCc....',
  '..CCCCCCCCCC....',
  '..CCCCCCCCCC.AA.',
  '..CCCCSSCCCC.YY.',
  '..CCCCCCCCC..YY.',
  '..CCCCCCCCC..AA.',
  '..CCCCCCCCC.....',
  '..CCCCCCCCCC....',
  '..CCCCCCCCCC....',
  '..CCCCCCCCCC....',
  '.cCCCCCCCCCCc...',
  '.cCCCCCCCCCCc...',
  '..cccccccccc....',
  '...cc....cc.....',
  '...ccc...ccc....',
  '................',
  '................',
  '................',
];

// ============================================================================
// CACHE DE OFFSCREEN BUFFERS
// ============================================================================
const spriteCache = new Map<string, HTMLCanvasElement>();
const tileCache = new Map<string, HTMLCanvasElement>();
const portraitCache = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function flipCanvasHorizontal(src: HTMLCanvasElement): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.save();
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  ctx.restore();
  return c;
}

function drawMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  scale: number,
  talismanActive: boolean
): void {
  for (let y = 0; y < matrix.length; y++) {
    const row = matrix[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      let color = CHAR_PALETTE[ch];
      if (ch === 'T' && talismanActive) color = PALETTE.talismanOn;
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

// ============================================================================
// MODO ALTO: HD PIXEL ART SPRITE LATERAL DA PROTAGONISTA (64x80 NATIVE PIXELS)
// Perfil lateral estilo Fran Bow / Little Nightmares:
// cabelo dourado com laço preto lateral, pele pálida, olhos amarelos brilhantes,
// vestido gótico vermelho com renda preta, meias escuras, Mary-Jane e pose agachada.
// ============================================================================
function renderHDPlayerSideFrame(
  facing: Facing,
  frame: number,
  pose: PlayerPose,
  talismanActive: boolean
): HTMLCanvasElement {
  if (facing === 'left') {
    const rightFrame = getPlayerSprite('high', 'right', frame, pose, talismanActive);
    return flipCanvasHorizontal(rightFrame);
  }

  const [c, ctx] = makeCanvas(64, 80);
  const walkCycle = frame % 4; // 0: idle, 1: stride A, 2: passing, 3: stride B
  const ink = '#131118';
  const tightsDark = '#221D21';
  const tightsMid = '#362F35';

  // ==========================================================================
  // POSE: ESCALANDO (3/4 costas-perfil agarrando degraus com braços e joelhos alternados)
  // ==========================================================================
  if (pose === 'climb') {
    const climbCycle = frame % 4;
    const isLeftHigh = climbCycle === 0 || climbCycle === 1;
    const bodyBob = climbCycle === 1 || climbCycle === 3 ? -1 : 0;

    // Perna traseira / mais distante
    if (isLeftHigh) {
      // Perna direita dobrada subindo o degrau
      px(ctx, 35, 50 + bodyBob, 6, 11, tightsMid);
      px(ctx, 37, 57 + bodyBob, 5, 8, tightsMid);
      px(ctx, 36, 64 + bodyBob, 9, 4, ink);
      px(ctx, 37, 65 + bodyBob, 7, 2, '#3A3238');
      // Perna esquerda estendida para baixo
      px(ctx, 25, 55 + bodyBob, 5, 19, tightsDark);
      px(ctx, 24, 72 + bodyBob, 8, 4, ink);
      px(ctx, 25, 73 + bodyBob, 6, 2, '#2B262B');
    } else {
      // Perna esquerda dobrada subindo o degrau
      px(ctx, 24, 49 + bodyBob, 6, 11, tightsMid);
      px(ctx, 23, 56 + bodyBob, 5, 8, tightsMid);
      px(ctx, 22, 63 + bodyBob, 9, 4, ink);
      px(ctx, 23, 64 + bodyBob, 7, 2, '#3A3238');
      // Perna direita estendida para baixo
      px(ctx, 34, 55 + bodyBob, 5, 19, tightsDark);
      px(ctx, 33, 72 + bodyBob, 8, 4, ink);
      px(ctx, 34, 73 + bodyBob, 6, 2, '#2B262B');
    }

    // Braço de alcance superior (atrás da cabeça/corpo)
    const reachArmX = isLeftHigh ? 41 : 38;
    const reachArmY = isLeftHigh ? 14 + bodyBob : 17 + bodyBob;
    px(ctx, reachArmX, reachArmY, 5, 13, ink);
    px(ctx, reachArmX + 1, reachArmY + 1, 3, 11, PALETTE.dress);
    px(ctx, reachArmX + 1, reachArmY - 3, 4, 4, PALETTE.skin); // mão segurando degrau acima

    // Saia plissada vista em 3/4 enquanto sobe
    const skirtTopY = 39 + bodyBob;
    for (let row = 0; row < 19; row++) {
      const y = skirtTopY + row;
      const w = 17 + Math.round(row * 0.55);
      const x = 22 - Math.round(row * 0.24);
      px(ctx, x - 1, y, w + 2, 1, ink);
      px(ctx, x, y, w, 1, row > 14 ? PALETTE.dressDeep : PALETTE.dress);
      if (row % 2 === 0 && row > 2 && row < 15) {
        px(ctx, x + 5, y, 2, 1, PALETTE.dressShadow);
        px(ctx, x + 12, y, 3, 1, PALETTE.dressLight);
      }
    }
    for (let lx = 19; lx <= 42; lx += 2) {
      px(ctx, lx, skirtTopY + 13, 2, 2, ink);
      px(ctx, lx, skirtTopY + 17, 2, 2, ink);
    }
    px(ctx, 23, skirtTopY, 16, 6, PALETTE.dressLight);
    px(ctx, 23, skirtTopY + 6, 16, 1, ink);

    // Corpete gótico
    px(ctx, 24, 26 + bodyBob, 16, 14, ink);
    px(ctx, 25, 27 + bodyBob, 14, 12, PALETTE.dress);
    px(ctx, 28, 27 + bodyBob, 7, 11, PALETTE.dressShadow);
    // Gargantilha visível na lateral do pescoço
    px(ctx, 28, 24 + bodyBob, 8, 2, ink);

    // Braço inferior de apoio (na frente)
    const holdArmX = isLeftHigh ? 34 : 36;
    const holdArmY = isLeftHigh ? 25 + bodyBob : 20 + bodyBob;
    px(ctx, holdArmX - 2, 27 + bodyBob, 6, 6, ink);
    px(ctx, holdArmX - 1, 28 + bodyBob, 4, 4, PALETTE.dressLight);
    px(ctx, holdArmX, holdArmY, 5, 9, PALETTE.dress);
    px(ctx, holdArmX + 2, holdArmY - 2, 4, 4, PALETTE.skin);

    // Cabeça voltada 3/4 para a escada, cabelo loiro cheio + laço preto + olho espiando
    const headX = 23;
    const headY = 9 + bodyBob;
    // Rosto lateral direito espiando para a frente/escada
    px(ctx, headX + 8, headY + 4, 11, 13, ink);
    px(ctx, headX + 9, headY + 5, 9, 11, PALETTE.skin);
    px(ctx, headX + 14, headY + 8, 4, 1, '#2D1E1A');
    px(ctx, headX + 15, headY + 9, 3, 3, PALETTE.eyes);
    dot(ctx, headX + 16, headY + 9, PALETTE.eyesCore);

    // Cabelo dourado em camadas cobrindo nuca e laterais + movimento ao escalar
    const hairSway = climbCycle === 0 ? -1 : climbCycle === 2 ? 1 : 0;
    px(ctx, headX, headY, 17, 7, '#E9CA86');
    px(ctx, headX + 3, headY - 1, 11, 2, '#FFF2C2');
    px(ctx, headX - 2 + hairSway, headY + 4, 14, 24, '#C99E57');
    px(ctx, headX + hairSway, headY + 6, 10, 20, '#E9CA86');
    px(ctx, headX + 2 + hairSway, headY + 12, 4, 13, '#FFF2C2');

    // Laço preto preso atrás da cabeça
    px(ctx, headX - 3, headY + 5, 5, 5, ink);
    dot(ctx, headX - 1, headY + 7, PALETTE.laceLight);
    px(ctx, headX - 4, headY + 10, 2, 7, ink);
    px(ctx, headX - 2, headY + 9, 2, 5, ink);

    return c;
  }

  // ==========================================================================
  // POSES: NORMAL, RUN, CROUCH, JUMP_UP, JUMP_FALL
  // ==========================================================================
  const crouching = pose === 'crouch';
  const running = pose === 'run';
  const jumpingUp = pose === 'jump_up';
  const jumpingFall = pose === 'jump_fall';
  const inAir = jumpingUp || jumpingFall;

  const crouchY = crouching ? 13 : running ? 2 : 0;
  const leanX = crouching ? 3 : running ? 2 : jumpingUp ? 1 : jumpingFall ? -1 : 0;
  const bobY =
    (inAir
      ? jumpingUp
        ? -2
        : -1
      : walkCycle === 1 || walkCycle === 3
      ? running
        ? -2
        : -1
      : 0) + crouchY;
  const strideF = inAir
    ? jumpingUp
      ? 5
      : 4
    : walkCycle === 1
    ? running
      ? 7
      : 5
    : walkCycle === 3
    ? running
      ? -6
      : -4
    : crouching
    ? 2
    : 0;
  const strideB = inAir
    ? jumpingUp
      ? -3
      : -4
    : walkCycle === 1
    ? running
      ? -6
      : -4
    : walkCycle === 3
    ? running
      ? 7
      : 5
    : crouching
    ? -2
    : 0;
  const armSwing = inAir
    ? jumpingUp
      ? 6
      : -6
    : walkCycle === 1
    ? running
      ? -7
      : -4
    : walkCycle === 3
    ? running
      ? 6
      : 4
    : crouching
    ? 3
    : 0;
  const skirtFlare = jumpingFall
    ? 3
    : crouching || jumpingUp || running
    ? 2
    : walkCycle === 1 || walkCycle === 3
    ? 1
    : 0;

  // Sombra de contato no chão apenas quando apoiada no solo/superfície
  if (!inAir) {
    px(ctx, 18, 75, 28, 3, 'rgba(0,0,0,0.52)');
    px(ctx, 21, 74, 22, 5, 'rgba(0,0,0,0.32)');
  }

  // 1. PERNAS DE PERFIL (MEIAS ESCURAS) + SAPATOS MARY-JANE
  if (jumpingUp) {
    // Pernas encolhidas no auge do salto
    px(ctx, 25 + strideB, 55, 5, 11, tightsDark);
    px(ctx, 23 + strideB, 64, 8, 4, ink);
    px(ctx, 24 + strideB, 65, 6, 2, '#2B262B');

    px(ctx, 32 + strideF, 53, 5, 10, tightsMid);
    px(ctx, 32 + strideF, 53, 2, 10, '#423940');
    px(ctx, 32 + strideF, 61, 9, 4, ink);
    px(ctx, 33 + strideF, 62, 7, 2, '#3A3238');
    dot(ctx, 37 + strideF, 62, PALETTE.talismanRim);
  } else if (jumpingFall) {
    // Pernas estendidas preparando o pouso
    px(ctx, 26 + strideB, 55, 5, 16, tightsDark);
    px(ctx, 25 + strideB, 69, 8, 4, ink);
    px(ctx, 26 + strideB, 70, 6, 2, '#2B262B');

    px(ctx, 32 + strideF, 56, 5, 17, tightsMid);
    px(ctx, 32 + strideF, 56, 2, 17, '#423940');
    px(ctx, 31 + strideF, 71, 9, 4, ink);
    px(ctx, 32 + strideF, 72, 7, 2, '#3A3238');
    dot(ctx, 36 + strideF, 72, PALETTE.talismanRim);
  } else {
    const legTopY = crouching ? 61 : 56;
    const legH = crouching ? 12 : 17;
    px(ctx, 27 + strideB, legTopY, 5, legH, tightsDark);
    px(ctx, 26 + strideB, 72, 8, 4, ink);
    px(ctx, 27 + strideB, 73, 6, 2, '#2B262B');

    px(ctx, 31 + strideF, legTopY, 5, legH, tightsMid);
    px(ctx, 31 + strideF, legTopY, 2, legH, '#423940');
    px(ctx, 30 + strideF, 72, 9, 4, ink);
    px(ctx, 31 + strideF, 73, 7, 2, '#3A3238');
    dot(ctx, 35 + strideF, 73, PALETTE.talismanRim);
  }

  // 2. CABELO ONDULADO ATRÁS DAS COSTAS (balança mais ao correr ou flutuar)
  const hairBackX =
    16 + leanX - (jumpingFall ? 3 : running ? 3 : jumpingUp ? 1 : walkCycle === 1 ? 1 : 0);
  const hairBackY = 17 + bobY - (jumpingFall ? 3 : running ? 1 : 0) + (jumpingUp ? 2 : 0);
  px(ctx, hairBackX, hairBackY, 13, 25, '#9A6F26');
  px(ctx, hairBackX + 2, hairBackY - 1, 12, 23, '#C99E57');
  px(ctx, hairBackX + 1, hairBackY + 9, 6, 15, '#E9CA86');
  px(ctx, hairBackX + 2, hairBackY + 17, 4, 8, '#FFF2C2');

  // 3. SAIA PLISSADA DE PERFIL COM DUAS FAIXAS DE RENDA PRETA + SOBRESSAIA
  const skirtTopY = 39 + bobY - (crouching ? 2 : 0);
  const skirtH = crouching ? 18 : jumpingFall ? 19 : 21;
  for (let row = 0; row < skirtH; row++) {
    const y = skirtTopY + row;
    const w = 16 + Math.round(row * 0.55) + skirtFlare * 2;
    const x = 22 + leanX - Math.round(row * 0.22) - skirtFlare;
    px(ctx, x - 1, y, w + 2, 1, ink);
    px(ctx, x, y, w, 1, row > skirtH - 5 ? PALETTE.dressDeep : PALETTE.dress);
    if (row % 2 === 0 && row > 2 && row < skirtH - 3) {
      px(ctx, x + 5, y, 2, 1, PALETTE.dressShadow);
      px(ctx, x + 11, y, 3, 1, PALETTE.dressLight);
    }
  }
  for (let lx = 19 + leanX; lx <= 42 + leanX; lx += 2) {
    px(ctx, lx, skirtTopY + skirtH - 6, 2, 2, ink);
    px(ctx, lx, skirtTopY + skirtH - 2, 2, 2, ink);
  }
  px(ctx, 23 + leanX, skirtTopY, 15, 6, PALETTE.dressLight);
  px(ctx, 23 + leanX, skirtTopY + 6, 15, 1, ink);

  // 4. CORPETE GÓTICO + GARGANTILHA + TALISMÃ
  px(ctx, 25 + leanX, 26 + bobY, 14, 14, ink);
  px(ctx, 26 + leanX, 27 + bobY, 12, 12, PALETTE.dress);
  px(ctx, 33 + leanX, 28 + bobY, 5, 10, PALETTE.dressShadow);
  px(ctx, 35 + leanX, 26 + bobY, 3, 3, PALETTE.skin);
  px(ctx, 35 + leanX, 29 + bobY, 3, 2, ink);
  px(ctx, 28 + leanX, 24 + bobY, 8, 2, ink);
  px(
    ctx,
    35 + leanX,
    25 + bobY,
    3,
    3,
    talismanActive ? PALETTE.talismanOn : PALETTE.talismanOff
  );
  dot(
    ctx,
    36 + leanX,
    25 + bobY,
    talismanActive ? PALETTE.talismanGlow : PALETTE.talismanRim
  );

  // 5. BRAÇO E MANGA BUFANTE EM PERFIL (erguido no pulo / aberto na queda)
  const armLiftY = jumpingUp ? -4 : jumpingFall ? -3 : 0;
  px(ctx, 27 + leanX + Math.floor(armSwing * 0.4), 27 + bobY + armLiftY, 6, 7, ink);
  px(ctx, 28 + leanX + Math.floor(armSwing * 0.4), 28 + bobY + armLiftY, 4, 5, PALETTE.dressLight);
  px(ctx, 28 + leanX + armSwing, 34 + bobY + armLiftY, 5, 8, PALETTE.dress);
  px(ctx, 28 + leanX + armSwing, 41 + bobY + armLiftY, 5, 2, ink);
  px(ctx, 29 + leanX + armSwing, 43 + bobY + armLiftY, 3, 4, PALETTE.skin);

  // 6. CABEÇA EM PERFIL LATERAL + OLHO AMARELO BRILHANTE + LAÇO PRETO ATRÁS
  const headX = 24 + leanX;
  const headY = 9 + bobY;
  px(ctx, headX + 3, headY + 4, 15, 13, ink);
  px(ctx, headX + 4, headY + 5, 13, 11, PALETTE.skin);
  px(ctx, headX + 16, headY + 10, 2, 2, PALETTE.skin);
  px(ctx, headX + 6, headY + 14, 10, 2, PALETTE.skinMid);
  dot(ctx, headX + 13, headY + 12, PALETTE.blush);

  px(ctx, headX + 12, headY + 8, 4, 1, '#2D1E1A');
  px(ctx, headX + 13, headY + 9, 3, 3, PALETTE.eyes);
  dot(ctx, headX + 14, headY + 9, PALETTE.eyesCore);
  dot(ctx, headX + 15, headY + 11, '#422006');

  px(ctx, headX, headY, 16, 6, '#E9CA86');
  px(ctx, headX + 3, headY - 1, 10, 2, '#FFF2C2');
  px(ctx, headX - 2, headY + 4, 10, 14, '#E9CA86');
  px(ctx, headX + 1, headY + 6, 4, 11, '#FFF2C2');
  px(ctx, headX + 10, headY + 4, 6, 4, '#E9CA86');
  px(ctx, headX + 14, headY + 5, 3, 3, '#FFF2C2');

  const ribbonLift = jumpingFall ? -2 : jumpingUp ? 1 : 0;
  px(ctx, headX - 4, headY + 4 + ribbonLift, 5, 5, ink);
  dot(ctx, headX - 2, headY + 6 + ribbonLift, PALETTE.laceLight);
  px(ctx, headX - 5, headY + 9 + ribbonLift, 2, 7, ink);
  px(ctx, headX - 3, headY + 8 + ribbonLift, 2, 5, ink);

  return c;
}

// ============================================================================
// MODO ALTO: HD PIXEL ART LATERAL DA CUIDADORA (64x104 NATIVE PIXEL GRID)
// Silhueta alta e severa segurando lanterna de latão à frente.
// ============================================================================
function renderHDCaretakerSideFrame(facing: Facing, frame: number): HTMLCanvasElement {
  if (facing === 'left') {
    return flipCanvasHorizontal(getCaretakerSprite('high', 'right', frame));
  }

  const [c, ctx] = makeCanvas(64, 104);
  const walk = frame % 4;
  const bob = walk === 1 || walk === 3 ? -1 : 0;
  const sway = walk === 1 ? 2 : walk === 3 ? -2 : 0;
  const stepF = walk === 1 ? 4 : walk === 3 ? -4 : 0;
  const stepB = -stepF;

  px(ctx, 16, 98, 30, 4, 'rgba(0,0,0,0.55)');

  // Botas andando
  px(ctx, 25 + stepB, 94, 7, 6, '#05070A');
  px(ctx, 31 + stepF, 94, 8, 6, '#05070A');

  // Longo vestido/manto escuro de preceptora (#1E293B)
  px(ctx, 20, 32 + bob, 22, 64, PALETTE.caretakerDark);
  px(ctx, 22, 33 + bob, 18, 61, PALETTE.caretakerSuit);
  px(ctx, 28, 35 + bob, 8, 57, PALETTE.caretakerLight);
  // Gola branca engomada
  px(ctx, 27, 29 + bob, 10, 4, '#CBD5E1');

  // Cabeça severa em perfil + coque rígido atrás
  px(ctx, 21, 9 + bob, 14, 12, '#334155');
  px(ctx, 17, 11 + bob, 6, 7, '#1E293B'); // coque atrás
  px(ctx, 26, 13 + bob, 11, 15, '#E2D4C8');
  px(ctx, 24, 10 + bob, 12, 4, '#334155');
  px(ctx, 33, 18 + bob, 3, 2, '#0F172A'); // olhar severo
  px(ctx, 33, 23 + bob, 3, 1, '#7F1D1D');

  // Braço estendido para a direita segurando a Lanterna de Latão
  px(ctx, 32, 36 + bob, 13, 6, PALETTE.caretakerSuit);
  px(ctx, 44, 38 + bob, 4, 4, '#E2D4C8');
  const lx = 46;
  const ly = 42 + bob + Math.floor(sway / 2);
  px(ctx, lx - 1, ly, 8, 2, PALETTE.brass);
  px(ctx, lx, ly + 2, 6, 9, PALETTE.lanternGlow);
  px(ctx, lx + 2, ly + 3, 2, 7, '#FFFFFF');
  px(ctx, lx - 1, ly + 11, 8, 2, PALETTE.brass);

  return c;
}

// ============================================================================
// RETRATOS DE DIÁLOGO (96x96 HD PIXEL ART E 32x32 8-BIT)
// ============================================================================
export function getDialoguePortrait(
  mode: GraphicsMode,
  mood: PortraitMood,
  talismanActive: boolean
): HTMLCanvasElement {
  const key = `${mode}_${mood}_${talismanActive ? 'on' : 'off'}`;
  const cached = portraitCache.get(key);
  if (cached) return cached;

  if (mode === 'low') {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#0B101D');
    if (mood === 'caretaker') {
      px(ctx, 10, 4, 12, 4, '#334155');
      px(ctx, 10, 8, 12, 12, '#D6C7B8');
      px(ctx, 12, 12, 2, 2, '#0F172A');
      px(ctx, 18, 12, 2, 2, '#0F172A');
      px(ctx, 6, 20, 20, 12, PALETTE.caretakerSuit);
      px(ctx, 12, 20, 8, 3, '#CBD5E1');
    } else {
      px(ctx, 8, 5, 16, 18, PALETTE.hair);
      px(ctx, 22, 6, 4, 4, PALETTE.laceDark);
      px(ctx, 10, 8, 12, 11, PALETTE.skin);
      px(ctx, 11, 12, 3, 3, PALETTE.eyes);
      px(ctx, 18, 12, 3, 3, PALETTE.eyes);
      px(ctx, 6, 21, 20, 11, PALETTE.dress);
      px(ctx, 12, 19, 8, 2, PALETTE.laceDark);
      px(ctx, 15, 20, 2, 3, talismanActive ? PALETTE.talismanOn : PALETTE.talismanOff);
    }
    portraitCache.set(key, c);
    return c;
  }

  // MODO ALTO: Retrato 96x96 Gótico Pixel Art fiel à referência
  const [c, ctx] = makeCanvas(96, 96);
  const ink = '#141219';

  // Arco de pedra gótico noturno + poeira estelar ao fundo
  px(ctx, 0, 0, 96, 96, '#131822');
  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 96; x++) {
      if (x < 10 || x >= 86 || y < 8) {
        const brick = ((Math.floor(x / 10) + Math.floor(y / 8)) % 3);
        dot(ctx, x, y, brick === 0 ? '#242B36' : brick === 1 ? '#2C3542' : '#1B212A');
      } else if ((x * 13 + y * 29) % 137 === 0) {
        dot(ctx, x, y, '#475569');
      }
    }
  }
  // Pilares laterais internos do arco
  px(ctx, 10, 8, 2, 88, '#333D4D');
  px(ctx, 84, 8, 2, 88, '#333D4D');
  px(ctx, 10, 8, 76, 2, '#333D4D');

  if (mood === 'caretaker') {
    px(ctx, 32, 12, 32, 10, '#1E293B');
    px(ctx, 28, 20, 40, 24, '#334155');
    px(ctx, 30, 26, 36, 30, '#D8C7B8');
    px(ctx, 30, 26, 36, 6, '#1E293B');
    px(ctx, 34, 42, 8, 5, '#0F172A');
    px(ctx, 54, 42, 8, 5, '#0F172A');
    px(ctx, 36, 44, 5, 3, '#1E293B');
    px(ctx, 55, 44, 5, 3, '#1E293B');
    px(ctx, 42, 52, 12, 2, '#6B2D2D');
    px(ctx, 14, 62, 68, 34, PALETTE.caretakerDark);
    px(ctx, 18, 64, 60, 32, PALETTE.caretakerSuit);
    px(ctx, 34, 58, 28, 8, '#E2E8F0');
    px(ctx, 45, 62, 6, 4, PALETTE.brass);
    for (let y = 28; y < 56; y++) {
      for (let x = 54; x < 66; x++) {
        if ((x + y) % 2 === 0) dot(ctx, x, y, 'rgba(254, 240, 138, 0.22)');
      }
    }
    portraitCache.set(key, c);
    return c;
  }

  // CABELO ONDULADO DOURADO ATRÁS + CACHOS SOLTOS
  px(ctx, 21, 22, 54, 56, '#966E35');
  px(ctx, 23, 20, 50, 54, '#C99E57');
  // Ondas nos ombros (mais cheias no lado direito como na referência)
  for (let i = 0; i < 6; i++) {
    px(ctx, 20 + i * 2, 48 + i * 3, 5, 24 - i * 2, '#E9CA86');
    px(ctx, 70 - i * 2, 44 + i * 3, 6, 28 - i * 2, '#E9CA86');
  }
  px(ctx, 73, 46, 4, 18, '#FFF2C2');

  // VESTIDO VERMELHO GÓTICO VITORIANO (decote quadrado + renda preta + laço no peito + espartilho)
  px(ctx, 12, 67, 72, 29, ink);
  px(ctx, 14, 68, 68, 28, PALETTE.dressDeep);
  px(ctx, 16, 69, 64, 27, PALETTE.dress);
  // Mangas bufantes
  px(ctx, 11, 70, 15, 22, PALETTE.dressShadow);
  px(ctx, 13, 71, 11, 15, PALETTE.dressLight);
  px(ctx, 70, 70, 15, 22, PALETTE.dressShadow);
  px(ctx, 72, 71, 11, 15, PALETTE.dressLight);
  // Decote quadrado expondo o colo pálido + babado de renda preta
  px(ctx, 32, 66, 32, 12, PALETTE.skinMid);
  px(ctx, 34, 66, 28, 10, PALETTE.skin);
  // Contorno de renda preta ao redor do decote quadrado
  px(ctx, 28, 67, 5, 16, ink);
  px(ctx, 63, 67, 5, 16, ink);
  for (let x = 28; x <= 64; x += 3) {
    px(ctx, x, 75, 3, 4, ink);
    dot(ctx, x + 1, 78, '#2C3344');
  }
  // Lacinho preto no centro do decote
  px(ctx, 41, 76, 5, 5, ink);
  px(ctx, 50, 76, 5, 5, ink);
  px(ctx, 46, 77, 4, 4, '#242936');
  px(ctx, 43, 81, 2, 6, ink);
  px(ctx, 51, 81, 2, 6, ink);
  // Espartilho trançado no centro do corpete
  px(ctx, 40, 82, 16, 14, PALETTE.dressShadow);
  px(ctx, 38, 82, 2, 14, ink);
  px(ctx, 56, 82, 2, 14, ink);
  for (let y = 84; y <= 94; y += 4) {
    px(ctx, 42, y, 12, 1, ink);
    px(ctx, 43, y - 1, 10, 1, '#2B3140');
  }

  // PESCOÇO + GARGANTILHA PRETA + PINGENTE DO TALISMÃ
  px(ctx, 41, 52, 14, 16, PALETTE.skinMid);
  px(ctx, 43, 52, 10, 15, PALETTE.skin);
  px(ctx, 40, 58, 16, 4, ink);
  px(ctx, 45, 62, 6, 6, ink);
  px(
    ctx,
    46,
    63,
    4,
    4,
    talismanActive ? PALETTE.talismanOn : PALETTE.talismanOff
  );
  dot(
    ctx,
    47,
    64,
    talismanActive ? PALETTE.talismanGlow : PALETTE.talismanRim
  );
  if (talismanActive) {
    for (let angle = 0; angle < 8; angle++) {
      const rx = Math.round(48 + Math.cos((angle * Math.PI) / 4) * 8);
      const ry = Math.round(65 + Math.sin((angle * Math.PI) / 4) * 8);
      dot(ctx, rx, ry, PALETTE.talismanGlow);
    }
  }

  // ROSTO PORCELANA DELICADO (ligeiro ângulo 3/4 como na referência)
  px(ctx, 30, 21, 35, 32, PALETTE.skin);
  px(ctx, 32, 50, 31, 4, PALETTE.skinMid);
  px(ctx, 36, 53, 23, 2, PALETTE.skinShadow);
  px(ctx, 30, 22, 3, 27, PALETTE.skinMid);
  px(ctx, 62, 22, 3, 27, PALETTE.skinMid);
  // Rubor suave
  px(ctx, 33, 41, 5, 3, PALETTE.blush);
  px(ctx, 56, 41, 5, 3, PALETTE.blush);

  // OLHOS MELANCÓLICOS AMARELO-ÂMBAR (pálpebra suave + brilho dourado)
  const eyeY = mood === 'shocked' ? 35 : 36;
  const eyeH = mood === 'shocked' ? 8 : 7;
  px(ctx, 33, eyeY - 1, 9, 2, '#3D251E');
  px(ctx, 52, eyeY - 1, 9, 2, '#3D251E');
  px(ctx, 34, eyeY + 1, 7, eyeH - 2, '#F1F5F9');
  px(ctx, 53, eyeY + 1, 7, eyeH - 2, '#F1F5F9');
  // Íris âmbar-dourada quente
  px(ctx, 35, eyeY + 1, 5, eyeH - 2, '#9A6F18');
  px(ctx, 54, eyeY + 1, 5, eyeH - 2, '#9A6F18');
  px(ctx, 36, eyeY + 2, 4, eyeH - 3, '#D4A024');
  px(ctx, 54, eyeY + 2, 4, eyeH - 3, '#D4A024');
  px(ctx, 36, eyeY + 2, 2, 2, '#FEF08A');
  px(ctx, 55, eyeY + 2, 2, 2, '#FEF08A');
  dot(ctx, 38, eyeY + 4, '#2B1B0E');
  dot(ctx, 56, eyeY + 4, '#2B1B0E');

  // Sobrancelhas finas expressivas
  if (mood === 'determined') {
    px(ctx, 34, 31, 8, 1, '#8C6432');
    px(ctx, 52, 31, 8, 1, '#8C6432');
  } else if (mood === 'melancholic') {
    px(ctx, 33, 32, 5, 1, '#8C6432');
    px(ctx, 37, 31, 4, 1, '#8C6432');
    px(ctx, 53, 31, 4, 1, '#8C6432');
    px(ctx, 56, 32, 5, 1, '#8C6432');
  } else {
    px(ctx, 34, 30, 8, 1, '#8C6432');
    px(ctx, 52, 30, 8, 1, '#8C6432');
  }

  // Nariz sutil & lábios delicados
  dot(ctx, 46, 44, PALETTE.skinShadow);
  if (mood === 'shocked') {
    px(ctx, 44, 48, 4, 3, '#9F4D4D');
  } else if (mood === 'hopeful') {
    px(ctx, 43, 49, 6, 1, '#B86B6B');
    dot(ctx, 42, 48, '#B86B6B');
    dot(ctx, 49, 48, '#B86B6B');
  } else {
    px(ctx, 44, 49, 5, 1, '#B86B6B');
  }

  // CABELO LOIRO CLARO EM CAMADAS + LAÇO PRETO LATERAL (igual à referência!)
  px(ctx, 27, 11, 42, 13, '#E9CA86');
  px(ctx, 32, 9, 32, 4, '#FFF2C2');
  // Franja fina desfiada sobre a testa
  px(ctx, 28, 20, 6, 12, '#E9CA86');
  px(ctx, 34, 20, 5, 10, '#FFF2C2');
  px(ctx, 39, 21, 5, 11, '#C99E57');
  px(ctx, 44, 19, 6, 11, '#FFF2C2');
  px(ctx, 50, 21, 5, 10, '#E9CA86');
  px(ctx, 55, 20, 6, 12, '#C99E57');
  px(ctx, 61, 20, 6, 13, '#E9CA86');
  // Mechas laterais finas emoldurando o rosto
  px(ctx, 25, 22, 6, 40, '#E9CA86');
  px(ctx, 26, 26, 2, 34, '#FFF2C2');
  px(ctx, 64, 22, 6, 40, '#E9CA86');
  px(ctx, 67, 26, 2, 34, '#C99E57');

  // Laço Preto Preso na Lateral Direita com Fitas Soltas
  px(ctx, 66, 17, 7, 6, ink);
  px(ctx, 70, 15, 5, 5, ink);
  px(ctx, 68, 18, 3, 3, '#2D3446');
  px(ctx, 69, 23, 2, 14, ink);
  px(ctx, 72, 22, 2, 11, ink);

  portraitCache.set(key, c);
  return c;
}

// ============================================================================
// ARTE COMPLETA EM PIXEL ART DA PROTAGONISTA NO ARCO GÓTICO (112x148)
// Recriação pixel-a-pixel da imagem de referência para a Tela de Título.
// ============================================================================
const showcaseCache = new Map<string, HTMLCanvasElement>();

export function getHeroShowcaseCanvas(
  mode: GraphicsMode,
  talismanActive: boolean
): HTMLCanvasElement {
  const key = `showcase_${mode}_${talismanActive ? 'on' : 'off'}`;
  const cached = showcaseCache.get(key);
  if (cached) return cached;

  if (mode === 'low') {
    const [c, ctx] = makeCanvas(64, 84);
    px(ctx, 0, 0, 64, 84, '#090D16');
    px(ctx, 6, 6, 52, 72, '#141B29');
    const sprite = getPlayerSprite('low', 'right', 0, 'normal', talismanActive);
    ctx.drawImage(sprite, 16, 18, 32, 48);
    showcaseCache.set(key, c);
    return c;
  }

  const [c, ctx] = makeCanvas(112, 148);
  const ink = '#131118';

  // 1. FUNDO DO ARCO NOTURNO + PAREDES DE PEDRA GÓTICA
  px(ctx, 0, 0, 112, 148, '#141A24');
  // Gradiente suave de poeira estelar dentro do arco
  for (let y = 14; y < 124; y++) {
    for (let x = 20; x < 92; x++) {
      if (y > 90 && (x + y) % 2 === 0) {
        dot(ctx, x, y, '#19212E');
      }
      if ((x * 17 + y * 31) % 193 === 0) {
        dot(ctx, x, y, '#475569');
      }
    }
  }

  // Alvenaria das paredes laterais e do arco
  for (let y = 0; y < 148; y++) {
    for (let x = 0; x < 112; x++) {
      const dx = x - 56;
      const dy = y - 46;
      const dist = Math.hypot(dx, dy);
      const inOuterWall =
        x < 21 ||
        x >= 91 ||
        (y < 46 && dist >= 35) ||
        y >= 122;

      if (!inOuterWall) continue;

      if (y >= 122) {
        // Piso de paralelepípedos em perspectiva
        const rowH = y < 130 ? 4 : y < 139 ? 5 : 6;
        const rowIdx = Math.floor((y - 122) / rowH);
        const isMortarY = (y - 122) % rowH === 0;
        const brickW = 11 + rowIdx;
        const off = (rowIdx % 2) * 5;
        const isMortarX = (x + off) % brickW === 0;
        if (isMortarY || isMortarX) {
          dot(ctx, x, y, '#141821');
        } else {
          const tone = (Math.floor((x + off) / brickW) + rowIdx) % 3;
          dot(ctx, x, y, tone === 0 ? '#272F3C' : tone === 1 ? '#303949' : '#202733');
        }
      } else {
        // Pedras da parede e aduelas do arco
        const rowIdx = Math.floor(y / 8);
        const isMortarY = y % 8 === 0;
        const off = (rowIdx % 2) * 7;
        const isMortarX = (x + off) % 14 === 0;
        if (isMortarY || isMortarX) {
          dot(ctx, x, y, '#12161E');
        } else {
          const tone = (Math.floor((x + off) / 14) + rowIdx) % 3;
          dot(ctx, x, y, tone === 0 ? '#232A36' : tone === 1 ? '#2A3341' : '#1B212C');
        }
      }
    }
  }

  // Pilares internos com capitel e base esculpidos
  for (const pxX of [17, 87]) {
    px(ctx, pxX, 46, 8, 76, '#2D3645');
    px(ctx, pxX + 1, 46, 2, 76, '#3C4759');
    px(ctx, pxX + 6, 46, 2, 76, '#1B212C');
    // Capitel
    px(ctx, pxX - 2, 42, 12, 4, '#364152');
    px(ctx, pxX - 1, 46, 10, 2, '#1A202B');
    // Base do pilar
    px(ctx, pxX - 2, 118, 12, 5, '#364152');
    px(ctx, pxX - 3, 123, 14, 4, '#262E3B');
  }
  // Borda interna do arco
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
    for (let r = 34; r <= 39; r++) {
      const ax = Math.round(56 + Math.cos(a) * r);
      const ay = Math.round(46 + Math.sin(a) * r);
      dot(ctx, ax, ay, r === 34 ? '#12161E' : r < 37 ? '#384354' : '#2A3342');
    }
  }

  // Sombra de contato no piso sob os pés
  px(ctx, 38, 134, 34, 6, 'rgba(10, 12, 18, 0.55)');
  px(ctx, 42, 136, 26, 4, 'rgba(10, 12, 18, 0.75)');

  // 2. PERNAS (MEIAS ESCURAS) & SAPATOS MARY-JANE COM FIVELA
  const tightsDark = '#221D21';
  const tightsMid = '#332C32';
  const tightsHi = '#423940';

  // Perna esquerda (do observador)
  px(ctx, 48, 100, 6, 27, ink);
  px(ctx, 49, 100, 4, 26, tightsMid);
  px(ctx, 50, 102, 2, 22, tightsHi);
  px(ctx, 49, 100, 1, 26, tightsDark);
  // Perna direita (levemente dobrada/avançada)
  px(ctx, 58, 100, 7, 25, ink);
  px(ctx, 59, 100, 5, 24, tightsMid);
  px(ctx, 61, 102, 2, 20, tightsHi);
  px(ctx, 59, 100, 1, 24, tightsDark);

  // Sapato esquerdo
  px(ctx, 44, 131, 11, 6, ink);
  px(ctx, 46, 127, 8, 5, ink);
  px(ctx, 45, 132, 9, 4, '#2A2428');
  px(ctx, 46, 132, 5, 2, '#3E363C');
  px(ctx, 47, 128, 6, 1, '#3E363C'); // tira
  dot(ctx, 52, 128, '#94A3B8'); // fivela

  // Sapato direito (mais próximo)
  px(ctx, 57, 130, 10, 8, ink);
  px(ctx, 59, 125, 8, 6, ink);
  px(ctx, 58, 131, 8, 5, '#2A2428');
  px(ctx, 59, 131, 4, 2, '#433B41');
  px(ctx, 60, 126, 6, 1, '#433B41'); // tira superior
  px(ctx, 60, 129, 6, 1, '#433B41'); // tira inferior
  px(ctx, 64, 128, 2, 2, '#94A3B8'); // fivela de metal

  // 3. CABELO ONDULADO ATRÁS (camada posterior)
  px(ctx, 42, 23, 28, 28, '#8D6630');
  px(ctx, 44, 24, 24, 25, '#C99E57');
  px(ctx, 64, 30, 7, 16, '#E9CA86'); // cacho ondulado direito
  px(ctx, 66, 41, 4, 7, '#FFF2C2');
  px(ctx, 41, 31, 4, 13, '#E9CA86'); // cacho esquerdo

  // 4. SAIA PLISSADA DUPLA + SOBRESSAIA DIVIDIDA COM RENDA PRETA
  // Silhueta principal da saia
  for (let row = 0; row < 35; row++) {
    const y = 68 + row;
    const halfW = Math.round(9 + row * 0.48);
    const leftX = 56 - halfW;
    const width = halfW * 2;
    px(ctx, leftX - 1, y, width + 2, 1, ink);
    px(ctx, leftX, y, width, 1, row > 26 ? PALETTE.dressDeep : PALETTE.dress);
  }
  // Pregas verticais da saia
  for (let row = 4; row < 32; row++) {
    const y = 68 + row;
    px(ctx, 48 - Math.round(row * 0.28), y, 2, 1, PALETTE.dressShadow);
    px(ctx, 53 - Math.round(row * 0.08), y, 2, 1, PALETTE.dressLight);
    px(ctx, 58 + Math.round(row * 0.12), y, 2, 1, PALETTE.dressShadow);
    px(ctx, 63 + Math.round(row * 0.28), y, 2, 1, PALETTE.dressLight);
  }
  // Duas faixas horizontais de babado em renda preta
  for (let x = 35; x <= 77; x += 2) {
    const curve1 = Math.round(Math.sin(((x - 35) / 42) * Math.PI) * 2);
    px(ctx, x, 90 + curve1, 2, 3, ink);
    dot(ctx, x, 91 + curve1, '#2B303D');
  }
  for (let x = 31; x <= 81; x += 2) {
    const curve2 = Math.round(Math.sin(((x - 31) / 50) * Math.PI) * 2);
    px(ctx, x, 100 + curve2, 2, 3, ink);
    dot(ctx, x, 101 + curve2, '#2B303D');
  }
  // Sobressaia (peplum dividido) curvando da cintura para os lados
  for (let i = 0; i < 12; i++) {
    px(ctx, 48 - i, 67 + i, 5, 3, PALETTE.dressLight);
    px(ctx, 47 - i, 70 + i, 5, 2, ink);
    px(ctx, 59 + i, 67 + i, 5, 3, PALETTE.dressLight);
    px(ctx, 60 + i, 70 + i, 5, 2, ink);
  }

  // 5. MANGAS LONGAS, OMBROS BUFANTES, PUNHOS DE RENDA E MÃOS PÁLIDAS
  // Braço esquerdo
  px(ctx, 39, 46, 8, 9, ink);
  px(ctx, 40, 47, 6, 7, PALETTE.dress);
  px(ctx, 41, 47, 4, 4, PALETTE.dressLight);
  px(ctx, 39, 55, 6, 1, ink); // fita abaixo do bufante
  for (let i = 0; i < 16; i++) {
    px(ctx, 39 - Math.floor(i * 0.3), 56 + i, 6, 1, ink);
    px(ctx, 40 - Math.floor(i * 0.3), 56 + i, 4, 1, PALETTE.dress);
  }
  px(ctx, 33, 72, 7, 3, ink); // punho de renda
  px(ctx, 34, 73, 5, 1, '#2C3344');
  // Mão esquerda
  px(ctx, 33, 75, 4, 6, PALETTE.skin);
  px(ctx, 34, 79, 2, 3, PALETTE.skinMid);

  // Braço direito
  px(ctx, 64, 46, 8, 9, ink);
  px(ctx, 65, 47, 6, 7, PALETTE.dress);
  px(ctx, 66, 47, 4, 4, PALETTE.dressLight);
  px(ctx, 66, 55, 6, 1, ink);
  for (let i = 0; i < 16; i++) {
    px(ctx, 66 + Math.floor(i * 0.3), 56 + i, 6, 1, ink);
    px(ctx, 67 + Math.floor(i * 0.3), 56 + i, 4, 1, PALETTE.dress);
  }
  px(ctx, 71, 72, 7, 3, ink); // punho de renda
  px(ctx, 72, 73, 5, 1, '#2C3344');
  // Mão direita
  px(ctx, 73, 75, 5, 6, PALETTE.skin);
  px(ctx, 74, 79, 2, 3, PALETTE.skinMid);

  // 6. CORPETE + DECOTE QUADRADO DE RENDA + LAÇO NO PEITO + ESPARTILHO
  px(ctx, 45, 45, 21, 23, ink);
  px(ctx, 46, 46, 19, 21, PALETTE.dress);
  // Decote quadrado expondo o colo
  px(ctx, 50, 44, 11, 6, PALETTE.skin);
  px(ctx, 48, 45, 2, 6, ink);
  px(ctx, 61, 45, 2, 6, ink);
  px(ctx, 49, 49, 13, 2, ink);
  // Lacinho preto no centro do peito
  px(ctx, 52, 50, 7, 3, ink);
  px(ctx, 53, 53, 1, 3, ink);
  px(ctx, 57, 53, 1, 3, ink);
  // Espartilho trançado no centro
  px(ctx, 51, 54, 9, 13, PALETTE.dressShadow);
  px(ctx, 50, 54, 1, 13, ink);
  px(ctx, 60, 54, 1, 13, ink);
  for (let y = 55; y <= 65; y += 3) {
    px(ctx, 52, y, 7, 1, ink);
    dot(ctx, 53, y + 1, ink);
    dot(ctx, 57, y + 1, ink);
  }

  // 7. PESCOÇO + GARGANTILHA + TALISMÃ
  px(ctx, 53, 38, 6, 7, PALETTE.skinMid);
  px(ctx, 54, 38, 4, 6, PALETTE.skin);
  px(ctx, 51, 41, 9, 2, ink);
  px(
    ctx,
    54,
    43,
    3,
    3,
    talismanActive ? PALETTE.talismanOn : PALETTE.talismanOff
  );
  dot(
    ctx,
    55,
    43,
    talismanActive ? PALETTE.talismanGlow : PALETTE.talismanRim
  );

  // 8. CABEÇA, ROSTO DELICADO, CABELO LOIRO ONDULADO E LAÇO PRETO LATERAL
  px(ctx, 46, 20, 18, 19, ink);
  px(ctx, 47, 21, 16, 17, PALETTE.skin);
  px(ctx, 48, 36, 14, 2, PALETTE.skinMid);
  px(ctx, 47, 32, 3, 2, PALETTE.blush);
  px(ctx, 59, 32, 3, 2, PALETTE.blush);

  // Olhos melancólicos suavemente sombreados com brilho dourado
  px(ctx, 48, 28, 4, 1, '#3D251E');
  px(ctx, 56, 28, 4, 1, '#3D251E');
  px(ctx, 49, 29, 3, 3, '#9A6F18');
  px(ctx, 56, 29, 3, 3, '#9A6F18');
  dot(ctx, 50, 29, '#FACC15');
  dot(ctx, 57, 29, '#FACC15');
  dot(ctx, 49, 29, '#FEF9C3');
  dot(ctx, 56, 29, '#FEF9C3');

  // Boca & nariz sutil
  dot(ctx, 53, 33, PALETTE.skinShadow);
  px(ctx, 52, 35, 3, 1, '#B86B6B');

  // Cabelo loiro claro (topo + franja desfiada + mechas laterais)
  px(ctx, 45, 16, 20, 7, '#E9CA86');
  px(ctx, 48, 15, 14, 3, '#FFF2C2');
  // Franja fina sobre a testa
  px(ctx, 46, 21, 3, 8, '#E9CA86');
  px(ctx, 49, 21, 3, 6, '#FFF2C2');
  px(ctx, 52, 22, 3, 6, '#C99E57');
  px(ctx, 55, 21, 3, 6, '#FFF2C2');
  px(ctx, 58, 21, 4, 8, '#E9CA86');
  px(ctx, 62, 22, 3, 13, '#C99E57');
  px(ctx, 44, 22, 3, 14, '#E9CA86');

  // Laço Preto na Lateral Direita da Cabeça com Fitas Caindo
  px(ctx, 64, 21, 4, 4, ink);
  px(ctx, 66, 19, 3, 3, ink);
  dot(ctx, 65, 22, '#334155');
  px(ctx, 66, 25, 1, 7, ink);
  px(ctx, 68, 24, 1, 5, ink);

  showcaseCache.set(key, c);
  return c;
}

// ============================================================================
// GETTERS DE SPRITES CACHEADOS (MODO BAIXO + MODO ALTO + EXTERNAL OVERRIDE)
// ============================================================================
export function getPlayerSprite(
  mode: GraphicsMode,
  facing: Facing,
  frame: number,
  pose: PlayerPose,
  talismanActive: boolean
): HTMLCanvasElement {
  if (mode === 'high' && ASSETS.walkFrames && ASSETS.walkFrames.length > 0) {
    const idx = frame % ASSETS.walkFrames.length;
    const url = ASSETS.walkFrames[idx];
    const img = url ? loadedExternalImages.get(url) : undefined;
    if (img && img.complete && img.naturalWidth > 0) {
      const key = `ext_p_${facing}_${idx}`;
      const cached = spriteCache.get(key);
      if (cached) return cached;
      const [c, ctx] = makeCanvas(64, 80);
      if (facing === 'left') {
        ctx.save();
        ctx.translate(64, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, 64, 80);
        ctx.restore();
      } else {
        ctx.drawImage(img, 0, 0, 64, 80);
      }
      spriteCache.set(key, c);
      return c;
    }
  }

  const f = frame % 4;
  const key = `pside_${mode}_${facing}_${f}_${pose}_${talismanActive ? 1 : 0}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  if (mode === 'low') {
    if (facing === 'left') {
      const rightC = getPlayerSprite('low', 'right', f, pose, talismanActive);
      const flipped = flipCanvasHorizontal(rightC);
      spriteCache.set(key, flipped);
      return flipped;
    }
    const [c, ctx] = makeCanvas(32, 48);
    let mat: string[];
    if (pose === 'crouch') {
      mat = PLAYER_8BIT_SIDE_CROUCH;
    } else if (pose === 'jump_up') {
      mat = PLAYER_8BIT_SIDE_JUMP_UP;
    } else if (pose === 'jump_fall') {
      mat = PLAYER_8BIT_SIDE_JUMP_FALL;
    } else if (pose === 'climb') {
      mat = f % 2 === 0 ? PLAYER_8BIT_SIDE_CLIMB_A : PLAYER_8BIT_SIDE_CLIMB_B;
    } else if (pose === 'run') {
      mat = f % 2 === 0 ? PLAYER_8BIT_SIDE_WALK : PLAYER_8BIT_SIDE_STAND;
    } else {
      mat = f % 2 === 1 ? PLAYER_8BIT_SIDE_WALK : PLAYER_8BIT_SIDE_STAND;
    }
    drawMatrix(ctx, mat, 2, talismanActive);
    spriteCache.set(key, c);
    return c;
  }

  const hd = renderHDPlayerSideFrame(facing, f, pose, talismanActive);
  spriteCache.set(key, hd);
  return hd;
}

export function getCaretakerSprite(
  mode: GraphicsMode,
  facing: Facing,
  frame: number
): HTMLCanvasElement {
  const f = frame % 4;
  const key = `careside_${mode}_${facing}_${f}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  if (mode === 'low') {
    if (facing === 'left') {
      const rightC = getCaretakerSprite('low', 'right', f);
      const flipped = flipCanvasHorizontal(rightC);
      spriteCache.set(key, flipped);
      return flipped;
    }
    const [c, ctx] = makeCanvas(32, 48);
    drawMatrix(ctx, CARETAKER_8BIT_SIDE, 2, false);
    spriteCache.set(key, c);
    return c;
  }

  const hd = renderHDCaretakerSideFrame(facing, f);
  spriteCache.set(key, hd);
  return hd;
}

// ============================================================================
// CENÁRIO LATERAL 2D (IMAGEM HD PIXEL ART + FALLBACK PROCEDURAL 8-BIT)
// ============================================================================
export function drawSideBackdrop(
  ctx: CanvasRenderingContext2D,
  room: SideRoomDefinition,
  mode: GraphicsMode,
  cameraX: number
): void {
  const bgImg = getLoadedRoomBackdrop(room.id, mode);

  if (bgImg) {
    const iw = bgImg.naturalWidth;
    const ih = bgImg.naturalHeight;
    const baseW = 1067; // 16:9 proporcional a 600px de altura
    const scaleX = iw / baseW;

    ctx.save();
    ctx.imageSmoothingEnabled = true;

    if (room.id === 0) {
      // Dormitório: 1067x600 exato
      ctx.drawImage(bgImg, Math.floor(-cameraX), 0, baseW, CANVAS_HEIGHT);
    } else if (room.id === 1) {
      // Corredor (1350px): trecho esquerdo espelhado (porta -> pilar) + trecho direito (pilar -> porta)
      const splitX = 487;
      ctx.save();
      ctx.translate(Math.floor(splitX - cameraX), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
        bgImg,
        Math.floor(580 * scaleX),
        0,
        Math.floor(splitX * scaleX),
        ih,
        0,
        0,
        splitX,
        CANVAS_HEIGHT
      );
      ctx.restore();

      const rightStart = 205;
      const rightW = baseW - rightStart; // 862px -> 487 + 862 = 1349px
      ctx.drawImage(
        bgImg,
        Math.floor(rightStart * scaleX),
        0,
        Math.floor(rightW * scaleX),
        ih,
        Math.floor(splitX - cameraX),
        0,
        rightW + 2,
        CANVAS_HEIGHT
      );
    } else if (room.id === 2) {
      // Escritório (1160px): cena principal 1067px + faixa de parede direita para a porta de saída
      ctx.drawImage(bgImg, Math.floor(-cameraX), 0, baseW, CANVAS_HEIGHT);
      const extW = room.width - baseW; // 93px
      ctx.drawImage(
        bgImg,
        Math.floor(116 * scaleX),
        0,
        Math.floor(extW * scaleX),
        ih,
        Math.floor(baseW - cameraX),
        0,
        extW + 2,
        CANVAS_HEIGHT
      );
    } else if (room.id === 4) {
      // Cozinha (832px): escala 0.78 para proporção natural com a protagonista + teto/piso contínuos
      const drawW = 832;
      const drawH = 468;
      const destY = 111;
      const dx = Math.floor(-cameraX);
      // Teto e vigas estendidas acima da cena
      ctx.drawImage(bgImg, 0, 0, iw, Math.floor(ih * 0.08), dx, 0, drawW, destY + 4);
      // Cozinha principal
      ctx.drawImage(bgImg, 0, 0, iw, Math.floor(ih * 0.965), dx, destY, drawW, Math.floor(drawH * 0.965));
      // Extensão contínua do piso até a borda inferior
      ctx.drawImage(
        bgImg,
        0,
        Math.floor(ih * 0.89),
        iw,
        Math.floor(ih * 0.075),
        dx,
        destY + Math.floor(drawH * 0.96) - 2,
        drawW,
        CANVAS_HEIGHT - (destY + Math.floor(drawH * 0.96)) + 4
      );
    } else if (room.id === 5) {
      // Enfermaria (832px): remove tarja preta inferior e ajusta escala 0.78 à altura da protagonista
      const drawW = 832;
      const srcRoomH = Math.floor(ih * 0.915);
      const drawH = 428;
      const destY = 126;
      const dx = Math.floor(-cameraX);
      // Teto estendido acima da parede
      ctx.drawImage(bgImg, 0, 0, iw, Math.floor(ih * 0.075), dx, 0, drawW, destY + 4);
      // Enfermaria principal (sem margem preta)
      ctx.drawImage(bgImg, 0, 0, iw, srcRoomH, dx, destY, drawW, drawH);
      // Extensão contínua do piso de ardósia até y=600
      ctx.drawImage(
        bgImg,
        0,
        Math.floor(ih * 0.845),
        iw,
        Math.floor(ih * 0.065),
        dx,
        destY + drawH - 2,
        drawW,
        CANVAS_HEIGHT - (destY + drawH) + 4
      );
    } else {
      // Saguão (1067x600 exato): fachada completa com arco central de saída
      ctx.drawImage(bgImg, Math.floor(-cameraX), 0, baseW, CANVAS_HEIGHT);
    }

    ctx.restore();
  } else {
    const hi = mode === 'high';

    // 1. Parede de fundo (y = 0 .. GROUND_Y)
    px(ctx, 0, 0, CANVAS_WIDTH, GROUND_Y, '#0B0F1A');
    px(ctx, 0, 0, CANVAS_WIDTH, 22, '#070A12');
    px(ctx, 0, 22, CANVAS_WIDTH, 4, '#1E293B');

    const stripW = 48;
    const startStrip = Math.floor(cameraX / stripW);
    const endStrip = Math.ceil((cameraX + CANVAS_WIDTH) / stripW);

    for (let s = startStrip; s <= endStrip; s++) {
      const sx = Math.floor(s * stripW - cameraX);
      if (room.wallStyle === 'foyer') {
        px(ctx, sx, 26, stripW - 1, 354, s % 2 === 0 ? '#151C2B' : '#182030');
        if (hi) {
          for (let by = 34; by < 378; by += 24) {
            px(ctx, sx, by, stripW, 1, '#0B0F18');
            px(ctx, sx + ((by / 24) % 2 === 0 ? 12 : 34), by, 1, 24, '#0B0F18');
          }
        }
      } else if (room.wallStyle === 'kitchen') {
        // Pedra rústica escura da cozinha com prateleiras altas e panelas penduradas
        px(ctx, sx, 26, stripW, 354, s % 2 === 0 ? '#1A1617' : '#201B1C');
        if (hi) {
          for (let by = 34; by < 378; by += 28) {
            px(ctx, sx, by, stripW, 1, '#100D0E');
            px(ctx, sx + ((by / 28) % 2 === 0 ? 14 : 36), by, 1, 28, '#100D0E');
          }
          if (Math.abs(s) % 4 === 1) {
            // Gancho de ferro + frigideira/panela de cobre pendurada no alto
            px(ctx, sx + 18, 92, 4, 24, '#0F172A');
            px(ctx, sx + 12, 114, 16, 14, '#7C2D12');
            px(ctx, sx + 14, 116, 12, 10, '#B45309');
          }
        }
      } else if (room.wallStyle === 'infirmary') {
        // Paredes clínico-góticas azul-esverdeadas apagadas da enfermaria
        px(ctx, sx, 26, stripW, 354, s % 2 === 0 ? '#16212A' : '#1B2731');
        if (hi) {
          px(ctx, sx + 16, 26, 2, 354, 'rgba(0,0,0,0.16)');
          px(ctx, sx + 34, 26, 2, 354, 'rgba(148,197,255,0.03)');
          if (Math.abs(s) % 6 === 3) {
            // Cruz discreta ou quadro anatômico emoldurado
            px(ctx, sx + 10, 126, 26, 34, '#0F172A');
            px(ctx, sx + 13, 129, 20, 28, '#263544');
            px(ctx, sx + 21, 136, 4, 14, '#991B1B');
            px(ctx, sx + 16, 141, 14, 4, '#991B1B');
          }
        }
      } else {
        const wallCol =
          room.wallStyle === 'office'
            ? s % 2 === 0
              ? '#211419'
              : '#27171D'
            : s % 2 === 0
            ? '#181E2B'
            : '#1D2434';
        px(ctx, sx, 26, stripW, 354, wallCol);
        if (hi) {
          px(ctx, sx + 14, 26, 2, 354, 'rgba(0,0,0,0.18)');
          px(ctx, sx + 32, 26, 2, 354, 'rgba(255,255,255,0.02)');
          if (Math.abs(s) % 5 === 2) {
            px(ctx, sx + 10, 140, 24, 68, '#101622');
            px(ctx, sx + 14, 150, 16, 48, '#263145');
          }
        }
      }

      const wainscot = room.wallStyle === 'infirmary' ? '#17282E' : '#1C1411';
      const wainscotPanel = room.wallStyle === 'infirmary' ? '#20373F' : '#261B16';
      const wainscotInner = room.wallStyle === 'infirmary' ? '#142228' : '#1A120E';
      px(ctx, sx, 380, stripW, 138, wainscot);
      if (hi) {
        px(ctx, sx + 6, 392, stripW - 12, 114, wainscotPanel);
        px(ctx, sx + 8, 394, stripW - 16, 110, wainscotInner);
      }
    }

    px(ctx, 0, 376, CANVAS_WIDTH, 6, room.wallStyle === 'infirmary' ? '#2B454F' : '#33231C');
    px(ctx, 0, GROUND_Y - 12, CANVAS_WIDTH, 12, '#120C09');

    // 2. Plano de chão sólido
    if (room.floorStyle === 'marble' || room.floorStyle === 'kitchen_tile') {
      const isKitchen = room.floorStyle === 'kitchen_tile';
      px(ctx, 0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y, isKitchen ? '#1A1413' : '#141A26');
      const tileW = 48;
      const startT = Math.floor(cameraX / tileW);
      const endT = Math.ceil((cameraX + CANVAS_WIDTH) / tileW);
      for (let row = 0; row < 3; row++) {
        const ty = GROUND_Y + row * 24;
        for (let t = startT; t <= endT; t++) {
          const tx = Math.floor(t * tileW - cameraX - row * 10);
          const light = (Math.abs(t) + row) % 2 === 0;
          const cLight = isKitchen ? '#3B2823' : PALETTE.marbleLight;
          const cDark = isKitchen ? '#221816' : PALETTE.marbleDark;
          px(ctx, tx, ty, tileW - 1, 23, light ? cLight : cDark);
        }
      }
    } else {
      px(ctx, 0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y, PALETTE.woodDark);
      const plankW = 64;
      const startP = Math.floor(cameraX / plankW);
      const endP = Math.ceil((cameraX + CANVAS_WIDTH) / plankW);
      for (let row = 0; row < 3; row++) {
        const py = GROUND_Y + row * 24;
        const col = row === 0 ? '#3F2E26' : row === 1 ? '#2F221C' : '#201511';
        px(ctx, 0, py, CANVAS_WIDTH, 22, col);
        px(ctx, 0, py + 22, CANVAS_WIDTH, 2, PALETTE.woodDeep);
        for (let p = startP; p <= endP; p++) {
          const seamX = Math.floor(p * plankW + ((row * 27) % plankW) - cameraX);
          px(ctx, seamX, py, 2, 24, PALETTE.woodDeep);
        }
      }

      if (room.floorStyle === 'carpet_wood') {
        px(ctx, 0, GROUND_Y + 4, CANVAS_WIDTH, 26, PALETTE.carpet);
        px(ctx, 0, GROUND_Y + 4, CANVAS_WIDTH, 2, PALETTE.carpetTrim);
        px(ctx, 0, GROUND_Y + 28, CANVAS_WIDTH, 2, PALETTE.carpetTrim);
      }
    }

    // 3. Arquitetura específica do Saguão (Modo Baixo 8-bit): Rampa da Escadaria, Patamar da Enfermaria e Passagem da Cozinha
    if (room.id === 3) {
      const rx1 = Math.floor(708 - cameraX);
      const rx2 = Math.floor(944 - cameraX);
      const landX = Math.floor(940 - cameraX);
      const landW = Math.floor(room.width - 940);
      const landY = 368;

      // Bloco de alvenaria sob o patamar direito + arco escuro para a Cozinha (térreo)
      px(ctx, landX, landY, landW, GROUND_Y - landY, '#141B29');
      px(ctx, landX + 4, landY + 12, landW - 8, 28, '#1C2536');

      const kDoorX = Math.floor(972 - cameraX);
      const kDoorW = 68;
      const kDoorY = 414;
      px(ctx, kDoorX - 6, kDoorY - 8, kDoorW + 12, GROUND_Y - kDoorY + 8, '#283244');
      px(ctx, kDoorX, kDoorY, kDoorW, GROUND_Y - kDoorY, '#05070A');
      px(ctx, kDoorX + 8, kDoorY - 10, kDoorW - 16, 12, '#05070A');
      px(ctx, kDoorX + 10, kDoorY + 16, kDoorW - 20, GROUND_Y - kDoorY - 16, 'rgba(251, 146, 60, 0.14)');

      // Porta da Enfermaria no patamar superior
      const iDoorX = Math.floor(960 - cameraX);
      const iDoorW = 66;
      const iDoorY = 222;
      px(ctx, iDoorX - 4, iDoorY - 4, iDoorW + 8, landY - iDoorY + 4, '#17100C');
      px(ctx, iDoorX, iDoorY, iDoorW, landY - iDoorY, '#2E1E16');
      px(ctx, iDoorX + 6, iDoorY + 6, iDoorW - 12, landY - iDoorY - 6, '#432D22');
      px(ctx, iDoorX + 14, iDoorY + 20, iDoorW - 28, 42, '#342219');
      px(ctx, iDoorX + 14, iDoorY + 76, iDoorW - 28, 46, '#342219');
      // Pequena placa com cruz vermelha ao lado da porta da Enfermaria
      px(ctx, iDoorX - 24, iDoorY + 48, 16, 20, '#0F172A');
      px(ctx, iDoorX - 22, iDoorY + 50, 12, 16, '#CBD5E1');
      px(ctx, iDoorX - 17, iDoorY + 53, 2, 10, '#991B1B');
      px(ctx, iDoorX - 20, iDoorY + 57, 8, 2, '#991B1B');
      px(ctx, iDoorX + iDoorW - 16, iDoorY + 84, 5, 7, PALETTE.brassLight);

      // Laje de pedra do patamar superior (y = 368)
      px(ctx, landX - 4, landY, landW + 4, 12, '#283244');
      px(ctx, landX - 4, landY, landW + 4, 3, '#64748B');

      // Corpo triangular de pedra da rampa da escadaria (x: 708..944, y: 522..368)
      ctx.fillStyle = '#151D2B';
      ctx.beginPath();
      ctx.moveTo(rx1, GROUND_Y);
      ctx.lineTo(rx1, 522);
      ctx.lineTo(rx2, landY);
      ctx.lineTo(rx2, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Degraus em rampa diagonal + balaustrada de pedra
      const steps = 14;
      const stepW = Math.ceil((rx2 - rx1) / steps) + 2;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const sx = Math.floor(rx1 + (rx2 - rx1) * t);
        const sy = Math.floor(522 + (landY - 522) * t);
        px(ctx, sx, sy, stepW, 6, '#334155');
        px(ctx, sx, sy, stepW, 2, '#64748B');
        px(ctx, sx, sy + 6, stepW, 4, '#0F172A');
        if (i % 2 === 0) {
          // Balaústre vertical de pedra sustentando o corrimão
          px(ctx, sx + 4, sy - 28, 4, 28, '#283244');
          px(ctx, sx + 5, sy - 28, 1, 28, '#475569');
        }
      }

      // Corrimão inclinado da escada + pilar inicial na base
      for (let pxOff = 0; pxOff <= rx2 - rx1; pxOff += 4) {
        const t = pxOff / Math.max(1, rx2 - rx1);
        const railY = Math.floor(522 + (landY - 522) * t - 32);
        px(ctx, rx1 + pxOff, railY, 6, 5, '#334155');
        px(ctx, rx1 + pxOff, railY, 6, 2, '#64748B');
      }
      px(ctx, rx1 - 6, 486, 12, GROUND_Y - 486, '#283244');
      px(ctx, rx1 - 8, 482, 16, 6, '#475569');
      px(ctx, rx1 - 4, 476, 8, 6, '#64748B');
    }
  }

  // Tábuas soltas e rangentes na faixa pisável (sempre visíveis para gameplay claro)
  for (const cz of room.creakZones) {
    const cx = Math.floor(cz.x1 - cameraX);
    const cw = Math.floor(cz.x2 - cz.x1);
    if (cx + cw < 0 || cx > CANVAS_WIDTH) continue;
    px(ctx, cx, GROUND_Y + 2, cw, 18, 'rgba(90, 62, 46, 0.85)');
    px(ctx, cx + 2, GROUND_Y + 3, cw - 4, 3, '#7C5A46');
    px(ctx, cx + 6, GROUND_Y + 10, cw - 12, 2, '#120B08');
    px(ctx, cx, GROUND_Y + 20, cw, 2, '#120B08');
  }
}

// ============================================================================
// PROPS LATERAIS DETALHADOS EM PIXEL ART (PERSPECTIVA 2D SIDE-SCROLLER)
// ============================================================================
const BACKDROP_PAINTED_KINDS = new Set<SideProp['kind']>([
  'window_tall',
  'bed_player',
  'bed_empty',
  'teddy',
  'portrait_wall',
  'desk',
  'stained_glass',
  'kitchen_stove',
  'infirmary_cot',
  'med_cabinet',
]);

export function drawSideProp(
  ctx: CanvasRenderingContext2D,
  prop: SideProp,
  screenX: number,
  mode: GraphicsMode,
  timeMs: number,
  flags: Record<string, boolean>,
  roomId = 0
): void {
  const { id, y, w, h, kind } = prop;
  const x = Math.floor(screenX);
  const hi = mode === 'high';
  const hasBg = Boolean(getLoadedRoomBackdrop(roomId, mode));

  // Quando a arte de fundo HD já contém o elemento arquitetônico, desenha apenas os itens coletáveis/interativos por cima
  if (hasBg) {
    if (BACKDROP_PAINTED_KINDS.has(kind)) return;
    if (kind === 'door_wood' && id !== 'door_3_out') return;
    if (kind === 'kitchen_table') {
      if (!flags.got_bread) {
        // 3 Pães artesanais dourados sobre a tábua de madeira na mesa da cozinha
        const tx = x + 36;
        const ty = y - 1;
        px(ctx, tx, ty + 2, 56, 3, 'rgba(0,0,0,0.45)');
        for (let i = 0; i < 3; i++) {
          const bx = tx + i * 19;
          const by = ty - 7 + (i === 1 ? -2 : 0);
          px(ctx, bx + 1, by, 14, 2, '#451A03');
          px(ctx, bx, by + 2, 16, 7, '#451A03');
          px(ctx, bx + 1, by + 1, 14, 7, '#B45309');
          px(ctx, bx + 2, by + 1, 12, 4, '#D97706');
          px(ctx, bx + 4, by + 2, 3, 2, '#FEF3C7');
          px(ctx, bx + 9, by + 2, 3, 2, '#FEF3C7');
          px(ctx, bx + 1, by + 6, 14, 2, '#78350F');
        }
      }
      return;
    }
    if (kind === 'pantry_shelf') {
      if (!flags.got_apple) {
        // Maçã Vermelha apoiada sobre o tampo de madeira do balcão da despensa
        const ax = x + 22;
        const ay = y + 163;
        px(ctx, ax - 1, ay + 10, 15, 3, 'rgba(0,0,0,0.5)');
        px(ctx, ax, ay + 1, 13, 10, '#7F1D1D');
        px(ctx, ax + 1, ay, 11, 10, '#DC2626');
        px(ctx, ax + 2, ay + 1, 9, 7, '#EF4444');
        px(ctx, ax + 3, ay + 2, 3, 3, '#FCA5A5');
        px(ctx, ax + 6, ay - 3, 2, 3, '#78350F');
        px(ctx, ax + 8, ay - 3, 5, 2, '#22C55E');
      }
      return;
    }
    if (kind === 'med_table') {
      if (!flags.got_medical_supplies) {
        // Caixa compacta de band-aids + rolo de faixas encaixados na bandeja metálica (sem sair da mesa)
        const mx = x + 16;
        const my = y - 1;
        px(ctx, mx, my + 1, 34, 3, 'rgba(0,0,0,0.45)');
        px(ctx, mx, my - 8, 17, 9, '#CBD5E1');
        px(ctx, mx + 1, my - 7, 15, 7, '#F8FAFC');
        px(ctx, mx + 7, my - 6, 3, 5, '#DC2626');
        px(ctx, mx + 6, my - 5, 5, 3, '#DC2626');
        px(ctx, mx + 20, my - 6, 12, 7, '#94A3B8');
        px(ctx, mx + 21, my - 5, 10, 5, '#F1F5F9');
        px(ctx, mx + 24, my - 4, 4, 3, '#CBD5E1');
      }
      return;
    }
    if (kind === 'nurse_desk') {
      if (!flags.read_nurse_note) {
        // Anotação da enfermeira ao lado do livro aberto sobre a escrivaninha
        px(ctx, x + 56, y - 3, 18, 5, '#FEF9C3');
        px(ctx, x + 62, y - 1, 5, 2, '#DC2626');
      }
      return;
    }
    if (kind === 'key_board') {
      // Na Secretaria, desenha a Chave Mestra deitada sobre a escrivaninha
      if (!flags.got_master_key) {
        const kx = x + 4;
        const ky = y + 4;
        // Sombra de contato na madeira da mesa
        px(ctx, kx, ky + 7, 26, 4, 'rgba(0,0,0,0.55)');
        // Anel e haste da chave dourada em pixel art
        px(ctx, kx, ky, 9, 9, '#131118');
        px(ctx, kx + 1, ky + 1, 7, 7, PALETTE.brassLight);
        px(ctx, kx + 3, ky + 3, 3, 3, '#3D1717');
        px(ctx, kx + 8, ky + 2, 18, 5, '#131118');
        px(ctx, kx + 9, ky + 3, 16, 3, PALETTE.brassLight);
        px(ctx, kx + 18, ky + 6, 3, 4, '#131118');
        px(ctx, kx + 19, ky + 6, 2, 3, PALETTE.brass);
        px(ctx, kx + 22, ky + 6, 3, 5, '#131118');
        px(ctx, kx + 23, ky + 6, 2, 4, PALETTE.brassLight);
      }
      return;
    }
    if (kind === 'iron_gate') {
      // Arco central do saguão HD: fechado mostra tranca metálica discreta; aberto revela a estrada da floresta sob o luar
      const archLeft = x + 8;
      const archRight = x + w - 4;
      const archW = archRight - archLeft;
      const cx = Math.floor((archLeft + archRight) / 2);
      const peakY = y + 7; // ~313
      const shoulderY = y + 70; // ~376
      const thresholdY = y + 185; // ~491 (alinha com a soleira antes do piso xadrez)

      if (!flags.gate_unlocked) {
        px(ctx, cx - 18, y + 118, 36, 7, '#0B0F18');
        px(ctx, cx - 16, y + 120, 32, 3, '#334155');
        px(ctx, cx - 6, y + 113, 12, 18, '#0B0F18');
        px(ctx, cx - 4, y + 115, 8, 14, PALETTE.brass);
        px(ctx, cx - 1, y + 120, 2, 6, '#05070A');
      } else {
        ctx.save();

        // Recorte exato no arco gótico pontiagudo da arte do Saguão
        ctx.beginPath();
        ctx.moveTo(archLeft, thresholdY);
        ctx.lineTo(archLeft, shoulderY);
        ctx.quadraticCurveTo(archLeft + 10, peakY + 14, cx, peakY);
        ctx.quadraticCurveTo(archRight - 10, peakY + 14, archRight, shoulderY);
        ctx.lineTo(archRight, thresholdY);
        ctx.closePath();
        ctx.clip();

        // Céu noturno tempestuoso e neblina prateada ao fundo
        const skyGrad = ctx.createLinearGradient(0, peakY, 0, thresholdY);
        skyGrad.addColorStop(0, '#070F1E');
        skyGrad.addColorStop(0.52, '#10233E');
        skyGrad.addColorStop(0.82, '#1C395E');
        skyGrad.addColorStop(1, '#0D1B2E');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(archLeft, peakY, archW, thresholdY - peakY);

        // Clarão difuso do luar entre as copas das árvores
        const moonHalo = ctx.createRadialGradient(cx, y + 76, 4, cx, y + 76, 56);
        moonHalo.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
        moonHalo.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = moonHalo;
        ctx.fillRect(archLeft, peakY, archW, thresholdY - peakY);

        // Camada distante de pinheiros na neblina
        ctx.fillStyle = '#0D1E34';
        const farTrees = [0.14, 0.28, 0.42, 0.58, 0.72, 0.86];
        for (const ft of farTrees) {
          const tx = Math.floor(archLeft + archW * ft);
          const th = 58 + Math.floor(Math.sin(ft * 20) * 12);
          ctx.beginPath();
          ctx.moveTo(tx, thresholdY - 28 - th);
          ctx.lineTo(tx - 13, thresholdY - 26);
          ctx.lineTo(tx + 13, thresholdY - 26);
          ctx.closePath();
          ctx.fill();
        }

        // Estrada da floresta molhada pela chuva desaparecendo na mata
        ctx.fillStyle = '#17283F';
        ctx.beginPath();
        ctx.moveTo(cx - 5, thresholdY - 46);
        ctx.lineTo(cx + 5, thresholdY - 46);
        ctx.lineTo(cx + 34, thresholdY);
        ctx.lineTo(cx - 34, thresholdY);
        ctx.closePath();
        ctx.fill();

        // Reflexo prateado do luar nas poças da estrada
        ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx - 2, thresholdY - 44);
        ctx.lineTo(cx + 2, thresholdY - 44);
        ctx.lineTo(cx + 18, thresholdY);
        ctx.lineTo(cx - 18, thresholdY);
        ctx.closePath();
        ctx.fill();

        // Árvores escuras em primeiro plano moldurando a estrada
        ctx.fillStyle = '#070F1C';
        ctx.fillRect(archLeft + 10, peakY + 26, 13, thresholdY - (peakY + 26));
        ctx.fillRect(archRight - 23, peakY + 22, 13, thresholdY - (peakY + 22));
        ctx.beginPath();
        ctx.moveTo(archLeft + 6, peakY + 52);
        ctx.lineTo(archLeft + 34, peakY + 64);
        ctx.lineTo(archLeft + 6, peakY + 74);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(archRight - 6, peakY + 46);
        ctx.lineTo(archRight - 34, peakY + 60);
        ctx.lineTo(archRight - 6, peakY + 70);
        ctx.fill();

        // Chuva externa visível apenas além da soleira aberta
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.36)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let r = 0; r < 18; r++) {
          const rx = archLeft + 12 + ((r * 19 + Math.floor(timeMs * 0.08)) % (archW - 24));
          const ry = peakY + 12 + ((r * 31 + Math.floor(timeMs * 0.34)) % (thresholdY - peakY - 14));
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 11);
        }
        ctx.stroke();

        // Neblina baixa entrando pela soleira
        const mistGrad = ctx.createLinearGradient(0, thresholdY - 26, 0, thresholdY);
        mistGrad.addColorStop(0, 'rgba(148, 197, 255, 0)');
        mistGrad.addColorStop(1, 'rgba(148, 197, 255, 0.24)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(archLeft, thresholdY - 26, archW, 26);

        // Folhas da porta dupla de carvalho abertas em perspectiva contra as ombreiras
        // Folha esquerda
        px(ctx, archLeft, shoulderY - 12, 14, thresholdY - (shoulderY - 12), '#1C130F');
        px(ctx, archLeft + 2, shoulderY - 8, 10, thresholdY - (shoulderY - 8), '#2E2019');
        px(ctx, archLeft + 12, shoulderY - 10, 2, thresholdY - (shoulderY - 10), '#475569');
        px(ctx, archLeft + 2, y + 112, 10, 5, '#0F172A');
        px(ctx, archLeft + 2, y + 150, 10, 5, '#0F172A');
        // Folha direita
        px(ctx, archRight - 14, shoulderY - 12, 14, thresholdY - (shoulderY - 12), '#1C130F');
        px(ctx, archRight - 12, shoulderY - 8, 10, thresholdY - (shoulderY - 8), '#2E2019');
        px(ctx, archRight - 14, shoulderY - 10, 2, thresholdY - (shoulderY - 10), '#475569');
        px(ctx, archRight - 12, y + 112, 10, 5, '#0F172A');
        px(ctx, archRight - 12, y + 150, 10, 5, '#0F172A');

        // Sombra interna suave do arco de pedra
        ctx.strokeStyle = 'rgba(5, 7, 10, 0.72)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(archLeft, thresholdY);
        ctx.lineTo(archLeft, shoulderY);
        ctx.quadraticCurveTo(archLeft + 10, peakY + 14, cx, peakY);
        ctx.quadraticCurveTo(archRight - 10, peakY + 14, archRight, shoulderY);
        ctx.lineTo(archRight, thresholdY);
        ctx.stroke();

        ctx.restore();

        // Feixe suave de luar derramando sobre os ladrilhos da entrada
        ctx.save();
        const floorGlow = ctx.createLinearGradient(0, thresholdY, 0, thresholdY + 54);
        floorGlow.addColorStop(0, 'rgba(148, 197, 255, 0.22)');
        floorGlow.addColorStop(1, 'rgba(148, 197, 255, 0)');
        ctx.fillStyle = floorGlow;
        ctx.beginPath();
        ctx.moveTo(archLeft + 12, thresholdY);
        ctx.lineTo(archRight - 12, thresholdY);
        ctx.lineTo(archRight + 16, thresholdY + 54);
        ctx.lineTo(archLeft - 16, thresholdY + 54);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return;
    }
  }

  switch (kind) {
    case 'window_tall': {
      // Janela alta gótica de orfanato com arco superior e luar azulado
      px(ctx, x, y + 20, w, h - 20, '#0B101D');
      px(ctx, x + 8, y + 6, w - 16, 18, '#0B101D');
      px(ctx, x + 6, y + 24, w - 12, h - 30, '#172C4C');
      px(ctx, x + 14, y + 10, w - 28, 16, '#172C4C');
      // Grades/vidraças em cruz
      px(ctx, x + Math.floor(w / 2) - 2, y + 8, 4, h - 14, '#090D16');
      px(ctx, x + 6, y + Math.floor(h * 0.45), w - 12, 4, '#090D16');
      px(ctx, x + 6, y + Math.floor(h * 0.72), w - 12, 4, '#090D16');
      // Peitoril de pedra
      px(ctx, x - 6, y + h - 8, w + 12, 10, '#2A3548');
      if (hi) {
        px(ctx, x + 8, y + h - 10, w - 16, 3, '#60A5FA');
      }
      break;
    }

    case 'stained_glass': {
      px(ctx, x, y + 24, w, h - 24, '#0B101D');
      px(ctx, x + 10, y + 6, w - 20, 22, '#0B101D');
      const cols = ['#1E3A8A', '#7F1D1D', '#312E81', '#1D4ED8'];
      const paneW = Math.floor((w - 16) / 4);
      for (let i = 0; i < 4; i++) {
        px(ctx, x + 8 + i * paneW, y + 26, paneW - 2, h - 34, cols[i]);
        if (hi) {
          const dropY = Math.floor((timeMs * 0.08 + i * 33) % (h - 46));
          px(ctx, x + 10 + i * paneW, y + 28 + dropY, 2, 8, '#93C5FD');
        }
      }
      px(ctx, x - 4, y + h - 8, w + 8, 8, '#283244');
      break;
    }

    case 'door_wood': {
      // Porta pesada no fundo da parede
      px(ctx, x - 4, y - 4, w + 8, h + 4, '#17100C');
      px(ctx, x, y, w, h, '#2E1E16');
      px(ctx, x + 6, y + 6, w - 12, h - 6, '#432D22');
      if (hi) {
        px(ctx, x + 12, y + 16, w - 24, 62, '#342219');
        px(ctx, x + 12, y + 92, w - 24, 72, '#342219');
      }
      // Maçaneta de latão
      px(ctx, x + w - 18, y + 96, 6, 8, PALETTE.brass);
      dot(ctx, x + w - 16, y + 98, PALETTE.brassLight);
      break;
    }

    case 'bed_player':
    case 'bed_empty': {
      // Cama de ferro em visão lateral
      px(ctx, x, y + 10, 6, h - 10, '#0F172A'); // cabeceira ferro
      px(ctx, x + w - 6, y + 26, 6, h - 26, '#0F172A'); // peseira ferro
      px(ctx, x + 6, y + 54, w - 12, 16, '#1E293B'); // estrado
      px(ctx, x + 6, y + 40, w - 12, 18, '#E2E8F0'); // colchão
      if (kind === 'bed_player') {
        px(ctx, x + 10, y + 30, 32, 12, '#F8FAFC'); // travesseiro amassado
        px(ctx, x + 36, y + 40, w - 44, 24, PALETTE.dress);
        if (hi) px(ctx, x + 40, y + 42, 46, 8, PALETTE.dressLight);
      } else {
        px(ctx, x + 10, y + 32, 30, 10, '#94A3B8');
        px(ctx, x + 34, y + 40, w - 42, 22, '#475569');
      }
      break;
    }

    case 'nightstand': {
      px(ctx, x, y + 4, w, h - 4, PALETTE.woodDark);
      px(ctx, x + 4, y + 8, w - 8, h - 12, PALETTE.wood);
      px(ctx, x + 8, y + 14, w - 16, 18, PALETTE.woodLight);
      dot(ctx, x + Math.floor(w / 2), y + 23, PALETTE.brassLight);
      // Desenho feito a giz de cera em cima da mesa
      if (!flags.got_drawing) {
        px(ctx, x + 8, y - 4, 20, 6, '#F8FAFC');
        dot(ctx, x + 12, y - 2, '#FACC15');
      }
      // Velinha acesa
      px(ctx, x + 40, y - 10, 6, 12, '#F1F5F9');
      const flick = Math.sin(timeMs * 0.015) > 0 ? 1 : 0;
      px(ctx, x + 41, y - 16 - flick, 4, 6, '#FBBF24');
      dot(ctx, x + 42, y - 14, '#FEF9C3');
      break;
    }

    case 'teddy': {
      // Ursinho de pelúcia encostado na parede
      px(ctx, x + 8, y + 18, 30, 34, '#6D4C3D');
      px(ctx, x + 11, y + 4, 24, 20, '#8C624F');
      px(ctx, x + 8, y, 7, 7, '#6D4C3D');
      px(ctx, x + 31, y, 7, 7, '#6D4C3D');
      px(ctx, x + 16, y + 14, 14, 9, '#C49A84');
      dot(ctx, x + 17, y + 10, '#090D16');
      dot(ctx, x + 28, y + 10, '#090D16');
      if (!flags.got_hairpin && Math.sin(timeMs * 0.008) > 0.4) {
        px(ctx, x + 20, y + 34, 6, 2, '#E2E8F0');
      }
      break;
    }

    case 'wardrobe': {
      // Armário alto de carvalho (esconderijo!)
      px(ctx, x - 3, y, w + 6, 10, '#18100C');
      px(ctx, x, y + 10, w, h - 10, '#2B1D16');
      px(ctx, x + 4, y + 14, w - 8, h - 22, '#3D2A20');
      if (hi) {
        px(ctx, x + 10, y + 22, w / 2 - 14, h - 42, '#2F2018');
        px(ctx, x + w / 2 + 4, y + 22, w / 2 - 14, h - 42, '#2F2018');
        dot(ctx, x + w / 2 - 6, y + 104, PALETTE.brassLight);
        dot(ctx, x + w / 2 + 5, y + 104, PALETTE.brassLight);
      }
      break;
    }

    case 'crates': {
      // Pilha de caixas de madeira escuras (esconderijo!)
      px(ctx, x, y + 42, 60, 70, '#261812');
      px(ctx, x + 3, y + 45, 54, 64, '#442E22');
      px(ctx, x + 6, y + 76, 48, 3, '#1C110C');
      px(ctx, x + 44, y + 12, 54, 100, '#1E130E');
      px(ctx, x + 47, y + 15, 48, 94, '#39261C');
      if (hi) {
        px(ctx, x + 50, y + 58, 42, 3, '#1C110C');
      }
      break;
    }

    case 'shadow_alcove': {
      // Nicho profundo sombrio na parede do corredor (esconderijo!)
      px(ctx, x, y, w, h, '#05070C');
      px(ctx, x - 4, y, 6, h, '#1C2434');
      px(ctx, x + w - 2, y, 6, h, '#1C2434');
      px(ctx, x - 4, y, w + 8, 8, '#1C2434');
      break;
    }

    case 'portrait_wall': {
      px(ctx, x, y, w, h, PALETTE.brass);
      px(ctx, x + 4, y + 4, w - 8, h - 8, '#0F172A');
      px(ctx, x + 20, y + 18, 22, 24, '#475569');
      px(ctx, x + 14, y + 44, 34, 34, '#1E293B');
      break;
    }

    case 'desk': {
      // Escrivaninha de mogno da Diretora em visão lateral
      px(ctx, x, y + 26, w, 12, '#3D1717');
      px(ctx, x + 6, y + 38, 28, h - 38, '#2A1010');
      px(ctx, x + w - 34, y + 38, 28, h - 38, '#2A1010');
      px(ctx, x + 34, y + 38, w - 68, 24, '#4A1F1F');
      // Abajur verde de mesa
      px(ctx, x + 34, y + 8, 12, 18, PALETTE.brass);
      px(ctx, x + 24, y - 4, 32, 14, '#166534');
      px(ctx, x + 28, y + 10, 24, 4, '#FEF08A');
      // Pasta "ADOÇÃO URGENTE"
      px(ctx, x + 96, y + 18, 48, 8, '#E7D3A8');
      px(ctx, x + 104, y + 16, 24, 3, '#DC2626');
      break;
    }

    case 'key_board': {
      px(ctx, x, y, w, h, '#2E1E17');
      px(ctx, x + 4, y + 4, w - 8, h - 8, '#473127');
      dot(ctx, x + 18, y + 18, PALETTE.talismanRim);
      dot(ctx, x + 34, y + 18, PALETTE.talismanRim);
      dot(ctx, x + 50, y + 18, PALETTE.talismanRim);
      if (!flags.got_master_key) {
        px(ctx, x + 31, y + 20, 7, 7, PALETTE.brassLight);
        px(ctx, x + 33, y + 27, 3, 18, PALETTE.brassLight);
        px(ctx, x + 36, y + 39, 4, 3, PALETTE.brassLight);
      }
      break;
    }

    case 'candle_stand': {
      px(ctx, x + 14, y + 26, 14, h - 26, '#334155');
      px(ctx, x + 8, y + h - 8, 26, 8, '#1E293B');
      px(ctx, x + 17, y + 12, 8, 14, '#F1F5F9');
      const flick = Math.sin(timeMs * 0.02 + x) > 0 ? 1 : 0;
      px(ctx, x + 18, y + 3 - flick, 6, 9, '#F59E0B');
      px(ctx, x + 20, y + 6 - flick, 2, 4, '#FEF08A');
      break;
    }

    case 'iron_gate': {
      // Estrada da floresta sob o luar visível além das grades
      px(ctx, x + 6, y + 10, w - 12, h - 10, '#070D19');
      // Árvores distantes da floresta
      px(ctx, x + 20, y + 40, 26, h - 40, '#0E1C2F');
      px(ctx, x + 76, y + 30, 28, h - 30, '#0E1C2F');
      if (!flags.gate_unlocked) {
        // Barras verticais de ferro forjado
        for (let bx = x + 12; bx < x + w - 10; bx += 18) {
          px(ctx, bx, y + 6, 6, h - 6, '#1E293B');
          px(ctx, bx + 1, y + 6, 2, h - 6, '#475569');
        }
        px(ctx, x, y + 60, w, 8, '#1E293B');
        px(ctx, x, y + 190, w, 8, '#1E293B');
        // Fechadura dourada
        px(ctx, x + Math.floor(w / 2) - 8, y + 146, 16, 22, PALETTE.brass);
        px(ctx, x + Math.floor(w / 2) - 2, y + 153, 4, 8, '#05070A');
      }
      break;
    }

    case 'ladder': {
      // Escada de madeira gótica apoiada em armário/estante (sempre visível em HD e 8-bit)
      px(ctx, x + 2, y + 4, w - 4, h - 4, 'rgba(0,0,0,0.34)');
      // Montantes verticais
      px(ctx, x + 2, y, 5, h, '#17100C');
      px(ctx, x + 3, y + 1, 3, h - 2, PALETTE.wood);
      px(ctx, x + w - 7, y, 5, h, '#17100C');
      px(ctx, x + w - 6, y + 1, 3, h - 2, PALETTE.wood);
      if (hi) {
        px(ctx, x + 3, y + 2, 1, h - 4, PALETTE.woodLight);
        px(ctx, x + w - 6, y + 2, 1, h - 4, PALETTE.woodLight);
      }
      // Degraus horizontais com sombra e pregos de ferro
      for (let ry = y + 14; ry <= y + h - 14; ry += 22) {
        px(ctx, x + 5, ry, w - 10, 5, '#17100C');
        px(ctx, x + 6, ry + 1, w - 12, 3, PALETTE.woodLight);
        px(ctx, x + 6, ry + 3, w - 12, 1, PALETTE.woodDark);
        if (hi) {
          dot(ctx, x + 4, ry + 2, '#94A3B8');
          dot(ctx, x + w - 5, ry + 2, '#94A3B8');
        }
      }
      break;
    }

    case 'kitchen_stove': {
      // Fogão antigo de ferro fundido com chaminé, brasas acesas e chaleira de cobre
      px(ctx, x + 16, 26, 22, y - 26, '#0F172A');
      px(ctx, x + 19, 26, 6, y - 26, '#1E293B');
      px(ctx, x, y + 20, w, h - 20, '#090D16');
      px(ctx, x + 4, y + 24, w - 8, h - 28, '#1E293B');
      px(ctx, x - 4, y + 18, w + 8, 8, '#334155');
      // Grelha com brasas alaranjadas pulsando
      px(ctx, x + 18, y + 54, 46, 36, '#090D16');
      const ember = Math.sin(timeMs * 0.012) > 0 ? 1 : 0;
      px(ctx, x + 22, y + 66 - ember, 38, 18 + ember, '#991B1B');
      px(ctx, x + 26, y + 70, 30, 12, '#EA580C');
      px(ctx, x + 32, y + 74, 16, 6, '#FACC15');
      // Fornalha / portas metálicas
      px(ctx, x + 72, y + 48, 34, 48, '#0F172A');
      px(ctx, x + 76, y + 52, 26, 40, '#334155');
      dot(ctx, x + 79, y + 70, PALETTE.brassLight);
      // Chaleira de cobre em cima
      px(ctx, x + 66, y - 4, 28, 22, '#7C2D12');
      px(ctx, x + 69, y - 1, 22, 16, '#B45309');
      px(ctx, x + 74, y - 8, 12, 5, '#D97706');
      px(ctx, x + 94, y + 2, 8, 6, '#7C2D12');
      break;
    }

    case 'kitchen_table': {
      // Mesa comprida de madeira rústica da cozinha
      px(ctx, x, y + 10, w, 12, '#2A1D17');
      px(ctx, x + 2, y + 12, w - 4, 7, '#523C32');
      px(ctx, x + 12, y + 22, 16, h - 22, '#2A1D17');
      px(ctx, x + w - 28, y + 22, 16, h - 22, '#2A1D17');
      px(ctx, x + 28, y + 22, w - 56, 12, '#3F2E26');
      // Tábua de corte e rolo de massa
      px(ctx, x + 132, y + 4, 42, 6, '#785745');
      px(ctx, x + 142, y - 2, 24, 5, '#A67C64');
      // 3 Pães dourados fresquinhos sobre um pano branco
      if (!flags.got_bread) {
        px(ctx, x + 34, y + 6, 82, 5, '#E2E8F0');
        for (let i = 0; i < 3; i++) {
          const bx = x + 40 + i * 24;
          const by = y - 6 + (i === 1 ? -4 : 0);
          px(ctx, bx, by, 20, 12, '#78350F');
          px(ctx, bx + 2, by - 2, 16, 4, '#B45309');
          px(ctx, bx + 2, by + 1, 16, 8, '#D97706');
          px(ctx, bx + 5, by + 2, 3, 2, '#FEF3C7');
          px(ctx, bx + 11, by + 2, 3, 2, '#FEF3C7');
        }
      }
      break;
    }

    case 'pantry_shelf': {
      // Balcão e estante alta da despensa (Modo Baixo 8-bit)
      px(ctx, x, y, w, h, '#201511');
      px(ctx, x + 6, y + 6, w - 12, 166, '#140C09');
      // Prateleiras superiores
      px(ctx, x + 4, y + 62, w - 8, 6, '#3F2E26');
      px(ctx, x + 4, y + 118, w - 8, 6, '#3F2E26');
      // Potes e mantimentos
      px(ctx, x + 20, y + 38, 18, 24, '#94A3B8');
      px(ctx, x + 48, y + 36, 18, 26, '#64748B');
      px(ctx, x + 88, y + 40, 24, 22, '#D6D3D1');
      px(ctx, x + 136, y + 92, 22, 26, '#991B1B');
      px(ctx, x + 24, y + 94, 28, 24, '#CBD5E1');
      // Balcão inferior alinhado à altura y + 178
      px(ctx, x - 4, y + 176, w + 8, 10, '#523C32');
      px(ctx, x + 4, y + 186, w - 8, h - 186, '#2E1F18');
      px(ctx, x + 14, y + 198, w / 2 - 20, h - 214, '#3F2E26');
      px(ctx, x + w / 2 + 6, y + 198, w / 2 - 20, h - 214, '#3F2E26');
      // Tigela e Maçã Vermelha brilhante no balcão
      px(ctx, x + 18, y + 171, 28, 5, '#475569');
      if (!flags.got_apple) {
        px(ctx, x + 24, y + 161, 14, 12, '#DC2626');
        px(ctx, x + 26, y + 163, 4, 4, '#FCA5A5');
        px(ctx, x + 30, y + 157, 2, 4, '#78350F');
        px(ctx, x + 32, y + 157, 5, 3, '#16A34A');
      }
      break;
    }

    case 'infirmary_cot': {
      // Cama de enfermaria em ferro branco-acinzentado com lençol limpo
      px(ctx, x, y + 8, 6, h - 8, '#64748B');
      px(ctx, x + w - 6, y + 24, 6, h - 24, '#64748B');
      px(ctx, x + 6, y + 54, w - 12, 12, '#334155');
      px(ctx, x + 6, y + 40, w - 12, 16, '#E2E8F0');
      px(ctx, x + 10, y + 30, 30, 12, '#F8FAFC');
      px(ctx, x + 38, y + 42, w - 46, 20, '#64748B');
      if (hi) px(ctx, x + 42, y + 44, 54, 6, '#94A3B8');
      break;
    }

    case 'med_table': {
      // Mesinha de curativos com caixa de band-aids e faixas esterilizadas
      px(ctx, x, y + 8, w, 10, '#475569');
      px(ctx, x + 2, y + 10, w - 4, 6, '#94A3B8');
      px(ctx, x + 10, y + 18, 8, h - 18, '#334155');
      px(ctx, x + w - 18, y + 18, 8, h - 18, '#334155');
      px(ctx, x + 14, y + 52, w - 28, 6, '#334155');
      if (!flags.got_medical_supplies) {
        // Caixa de primeiros socorros (band-aids)
        px(ctx, x + 16, y - 6, 32, 14, '#F8FAFC');
        px(ctx, x + 29, y - 3, 6, 8, '#DC2626');
        px(ctx, x + 26, y - 1, 12, 4, '#DC2626');
        // Rolos de faixas brancas ao lado
        px(ctx, x + 58, y - 4, 16, 12, '#E2E8F0');
        px(ctx, x + 62, y - 2, 8, 8, '#CBD5E1');
        px(ctx, x + 76, y - 2, 14, 10, '#F8FAFC');
      }
      break;
    }

    case 'med_cabinet': {
      // Armário alto de vidro com frascos de remédios
      px(ctx, x, y, w, h, '#1E293B');
      px(ctx, x + 6, y + 8, w - 12, h - 68, '#0F172A');
      px(ctx, x + 6, y + 54, w - 12, 4, '#334155');
      px(ctx, x + 6, y + 102, w - 12, 4, '#334155');
      // Frascos coloridos atrás do vidro
      px(ctx, x + 18, y + 32, 10, 22, '#0284C7');
      px(ctx, x + 36, y + 36, 12, 18, '#B45309');
      px(ctx, x + 62, y + 30, 10, 24, '#0D9488');
      px(ctx, x + 82, y + 38, 12, 16, '#991B1B');
      px(ctx, x + 22, y + 80, 14, 22, '#38BDF8');
      px(ctx, x + 54, y + 78, 12, 24, '#D97706');
      px(ctx, x + 78, y + 82, 14, 20, '#E2E8F0');
      // Gavetas inferiores
      px(ctx, x + 6, y + h - 54, w - 12, 46, '#283548');
      dot(ctx, x + Math.floor(w / 2), y + h - 32, PALETTE.brassLight);
      break;
    }

    case 'nurse_desk': {
      // Escrivaninha da enfermeira com luminária e prancheta da anotação
      px(ctx, x, y + 20, w, 10, '#2B1D16');
      px(ctx, x + 2, y + 22, w - 4, 6, '#523C32');
      px(ctx, x + 10, y + 30, 20, h - 30, '#201511');
      px(ctx, x + w - 30, y + 30, 20, h - 30, '#201511');
      px(ctx, x + 30, y + 30, w - 60, 24, '#3D2A20');
      // Luminária quente
      px(ctx, x + 20, y + 2, 10, 18, PALETTE.brass);
      px(ctx, x + 12, y - 8, 26, 12, '#0F766E');
      px(ctx, x + 16, y + 4, 18, 4, '#FEF08A');
      // Prancheta / Anotação da Enfermeira sobre a mesa
      px(ctx, x + 68, y + 10, 38, 10, '#78350F');
      px(ctx, x + 72, y + 8, 30, 8, '#F8FAFC');
      px(ctx, x + 76, y + 10, 18, 2, '#1E293B');
      px(ctx, x + 76, y + 13, 14, 2, '#991B1B');
      break;
    }
  }
}
