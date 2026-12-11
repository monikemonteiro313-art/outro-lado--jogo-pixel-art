export type GraphicsMode = 'high' | 'low';

export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'DIALOGUE'
  | 'TRANSITION'
  | 'CAUGHT'
  | 'ENDING';

export type Facing = 'left' | 'right';

export type PlayerPose = 'normal' | 'run' | 'crouch' | 'jump_up' | 'jump_fall' | 'climb';

export type PortraitMood = 'melancholic' | 'determined' | 'shocked' | 'hopeful' | 'caretaker';

export type InventoryItemId =
  | 'talisman'
  | 'drawing'
  | 'hairpin'
  | 'master_key'
  | 'bread'
  | 'apple'
  | 'bandaid'
  | 'bandage';

export interface InventoryItem {
  id: InventoryItemId;
  name: string;
  description: string;
  active?: boolean;
}

export interface DialogueLine {
  speaker: string;
  mood: PortraitMood;
  text: string;
}

export interface LightSource {
  x: number; // world X coordinate
  y: number; // world Y coordinate
  radius: number;
  color: string;
  flicker?: boolean;
  moonbeam?: boolean; // diagonal moonlight shaft from high window
}

export interface SideProp {
  id: string;
  kind:
    | 'window_tall'
    | 'door_wood'
    | 'bed_player'
    | 'bed_empty'
    | 'nightstand'
    | 'teddy'
    | 'wardrobe'
    | 'crates'
    | 'portrait_wall'
    | 'desk'
    | 'key_board'
    | 'stained_glass'
    | 'iron_gate'
    | 'candle_stand'
    | 'shadow_alcove'
    | 'ladder'
    | 'kitchen_stove'
    | 'kitchen_table'
    | 'pantry_shelf'
    | 'infirmary_cot'
    | 'med_cabinet'
    | 'med_table'
    | 'nurse_desk';
  x: number; // world X (left edge)
  y: number; // world Y (top edge)
  w: number;
  h: number;
  isHidingSpot?: boolean; // player can hold Shift here to hide behind it
}

export interface ClimbZone {
  id: string;
  x: number;
  w: number;
  topY: number;
  bottomY: number;
}

export interface PlatformSurface {
  x: number;
  w: number;
  topY: number;
}

export interface RampSurface {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface CreakZone {
  x1: number;
  x2: number;
}

export interface InteractiveObject {
  id: string;
  x: number; // world center X
  y: number; // indicator height Y
  triggerY?: number; // optional expected player ground Y for multi-level rooms
  maxYDist?: number;
  radius: number; // horizontal interaction distance
  prompt: string;
  oneTime?: boolean;
  sparkleColor?: string;
}

export interface CaretakerSideEntity {
  x: number;
  y: number; // floor Y (480)
  facing: Facing;
  minX: number;
  maxX: number;
  speed: number;
  waitTimer: number;
  alertTimer: number;
  investigateX: number | null;
  walkFrame: number;
  walkTimer: number;
}

export interface SideRoomDefinition {
  id: number;
  name: string;
  subtitle: string;
  width: number; // total horizontal room width (>= 800)
  floorStyle: 'wood' | 'carpet_wood' | 'marble' | 'kitchen_tile';
  wallStyle: 'dormitory' | 'corridor' | 'office' | 'foyer' | 'kitchen' | 'infirmary';
  ambientDarkness: number;
  hasRain?: boolean;
  spawnX: number;
  spawnFacing: Facing;
  props: SideProp[];
  climbZones: ClimbZone[];
  platforms: PlatformSurface[];
  ramps?: RampSurface[];
  creakZones: CreakZone[];
  lights: LightSource[];
  interactives: InteractiveObject[];
  caretaker?: {
    x: number;
    facing: Facing;
    minX: number;
    maxX: number;
    speed: number;
  };
}

export interface ExternalAssetOverrides {
  portraitIdle?: string;
  walkFrames?: string[];
  bgRooms?: string[];
}
