import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { audioEngine } from '../game/audio';
import { GothicLightingSystem } from '../game/lighting';
import {
  CAUGHT_DIALOGUE,
  FOYER_ARRIVAL_DIALOGUE,
  getEndingCutsceneDialogue,
  INTRO_DIALOGUE,
  ITEM_CATALOG,
  resolveInteraction,
  TALISMAN_FAIL_DIALOGUE,
} from '../game/narrative';
import {
  drawSideBackdrop,
  drawSideProp,
  getCaretakerSprite,
  getPlayerSprite,
  preloadExternalAssets,
} from '../game/pixelArt';
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, ROOMS } from '../game/rooms';
import {
  CaretakerSideEntity,
  ClimbZone,
  DialogueLine,
  Facing,
  GameState,
  GraphicsMode,
  InventoryItemId,
  PlatformSurface,
  PlayerPose,
  RampSurface,
  SideProp,
} from '../game/types';
import { ItemIcon } from './ItemIcon';
import { HeroShowcaseCanvas, PortraitCanvas } from './PortraitCanvas';

interface CreakRipple {
  x: number;
  y: number;
  age: number;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
}

function createCaretakerForRoom(roomId: number): CaretakerSideEntity | null {
  const def = ROOMS[roomId]?.caretaker;
  if (!def) return null;
  return {
    x: def.x,
    y: GROUND_Y,
    facing: def.facing,
    minX: def.minX,
    maxX: def.maxX,
    speed: def.speed,
    waitTimer: 0.4,
    alertTimer: 0,
    investigateX: null,
    walkFrame: 0,
    walkTimer: 0,
  };
}

function clampCameraX(playerX: number, roomWidth: number): number {
  const maxCam = Math.max(0, roomWidth - CANVAS_WIDTH);
  return Math.max(0, Math.min(maxCam, playerX - CANVAS_WIDTH * 0.42));
}

function findHidingPropAt(props: SideProp[], x: number): SideProp | null {
  for (const p of props) {
    if (!p.isHidingSpot) continue;
    if (x >= p.x - 10 && x <= p.x + p.w + 10) {
      return p;
    }
  }
  return null;
}

function findClimbZoneAt(zones: ClimbZone[], x: number): ClimbZone | null {
  for (const z of zones) {
    if (x >= z.x - 10 && x <= z.x + z.w + 10) {
      return z;
    }
  }
  return null;
}

function findSupportingPlatform(
  platforms: PlatformSurface[],
  x: number,
  y: number
): PlatformSurface | null {
  for (const p of platforms) {
    if (x >= p.x - 8 && x <= p.x + p.w + 8 && Math.abs(y - p.topY) <= 6) {
      return p;
    }
  }
  return null;
}

function getRampYAt(ramp: RampSurface, x: number): number {
  const span = Math.max(1, ramp.x2 - ramp.x1);
  const t = Math.max(0, Math.min(1, (x - ramp.x1) / span));
  return ramp.y1 + (ramp.y2 - ramp.y1) * t;
}

function findSupportingRamp(
  ramps: RampSurface[] | undefined,
  x: number,
  y: number
): RampSurface | null {
  if (!ramps) return null;
  for (const r of ramps) {
    if (x >= r.x1 - 4 && x <= r.x2 + 4) {
      const ry = getRampYAt(r, x);
      if (Math.abs(y - ry) <= 14) {
        return r;
      }
    }
  }
  return null;
}

export const OrphanageGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightingRef = useRef<GothicLightingSystem | null>(null);

  // React UI state (synced only on discrete transitions)
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [graphicsMode, setGraphicsMode] = useState<GraphicsMode>('high');
  const [roomIndex, setRoomIndex] = useState<number>(0);
  const [inventory, setInventory] = useState<InventoryItemId[]>(['talisman']);
  const [talismanActive, setTalismanActive] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [typedChars, setTypedChars] = useState<number>(0);
  const [nearbyPrompts, setNearbyPrompts] = useState<Array<{ id: string; prompt: string }>>([]);
  const [isHidingUI, setIsHidingUI] = useState<boolean>(false);
  const [isSneakingUI, setIsSneakingUI] = useState<boolean>(false);
  const [isRunningUI, setIsRunningUI] = useState<boolean>(false);
  const [canHideUI, setCanHideUI] = useState<boolean>(false);
  const [canClimbUI, setCanClimbUI] = useState<boolean>(false);
  const [isClimbingUI, setIsClimbingUI] = useState<boolean>(false);
  const [touchStealthLocked, setTouchStealthLocked] = useState<boolean>(false);
  const [selectedItemTip, setSelectedItemTip] = useState<InventoryItemId | null>(null);
  const [viewingDrawing, setViewingDrawing] = useState<boolean>(false);
  const [endingCardVisible, setEndingCardVisible] = useState<boolean>(false);

  // Mutable 60fps engine state
  const engineRef = useRef({
    gameState: 'TITLE_MENU' as GameState,
    graphicsMode: 'high' as GraphicsMode,
    roomIndex: 0,
    cameraX: clampCameraX(ROOMS[0].spawnX, ROOMS[0].width),
    player: {
      x: ROOMS[0].spawnX,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      isClimbing: false,
      climbFrame: 0,
      climbTimer: 0,
      canClimbHere: false,
      facing: ROOMS[0].spawnFacing as Facing,
      walkFrame: 0,
      walkTimer: 0,
      stepSoundAccum: 0,
      isHiding: false,
      hidingKind: null as SideProp['kind'] | null,
      isSneaking: false,
      isRunning: false,
      canHideHere: false,
    },
    touchStealthLocked: false,
    viewingDrawing: false,
    caretaker: null as CaretakerSideEntity | null,
    keys: new Set<string>(),
    flags: {} as Record<string, boolean>,
    inventory: ['talisman'] as InventoryItemId[],
    talismanActive: false,
    talismanPulseProgress: 0,
    endingWalkTimer: 0,
    endingDialogueFired: false,
    fadeAlpha: 0,
    transitionPhase: 'none' as 'none' | 'out' | 'in',
    pendingRoom: null as { roomId: number; x?: number; y?: number } | null,
    pendingPostDialogue: null as
      | null
      | { type: 'transition'; roomId: number; x?: number; y?: number }
      | { type: 'caught_reset' }
      | { type: 'ending_card' },
    creakRipples: [] as CreakRipple[],
    rainDrops: Array.from({ length: 75 }, () => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      speed: 390 + Math.random() * 220,
      len: 10 + Math.random() * 12,
    })) as RainDrop[],
    dustMotes: Array.from({ length: 30 }, () => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * (GROUND_Y + 20),
      vx: -6 + Math.random() * 12,
      vy: -7 + Math.random() * 5,
      alpha: 0.14 + Math.random() * 0.32,
    })) as DustMote[],
    nearestInteractiveId: null as string | null,
    secondaryInteractiveId: null as string | null,
    nearbySignature: '',
    lastCreakZoneIndex: -1,
  });

  useEffect(() => {
    preloadExternalAssets();
    lightingRef.current = new GothicLightingSystem();
    return () => {
      audioEngine.dispose();
    };
  }, []);

  const openDialogue = useCallback(
    (
      lines: DialogueLine[],
      postAction: typeof engineRef.current.pendingPostDialogue = null,
      targetState: GameState = 'DIALOGUE'
    ) => {
      if (lines.length === 0) {
        if (postAction?.type === 'transition') {
          engineRef.current.pendingRoom = {
            roomId: postAction.roomId,
            x: postAction.x,
            y: postAction.y,
          };
          engineRef.current.transitionPhase = 'out';
          engineRef.current.gameState = 'TRANSITION';
          setGameState('TRANSITION');
        }
        return;
      }
      engineRef.current.gameState = targetState;
      engineRef.current.pendingPostDialogue = postAction;
      engineRef.current.keys.clear();
      setGameState(targetState);
      setDialogueQueue(lines);
      setDialogueIndex(0);
      setTypedChars(0);
    },
    []
  );

  const startNewGame = useCallback(() => {
    audioEngine.unlock();
    const eng = engineRef.current;
    eng.roomIndex = 0;
    eng.cameraX = clampCameraX(ROOMS[0].spawnX, ROOMS[0].width);
    eng.player = {
      x: ROOMS[0].spawnX,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      isClimbing: false,
      climbFrame: 0,
      climbTimer: 0,
      canClimbHere: false,
      facing: ROOMS[0].spawnFacing,
      walkFrame: 0,
      walkTimer: 0,
      stepSoundAccum: 0,
      isHiding: false,
      hidingKind: null,
      isSneaking: false,
      isRunning: false,
      canHideHere: false,
    };
    eng.touchStealthLocked = false;
    eng.caretaker = createCaretakerForRoom(0);
    eng.flags = {};
    eng.inventory = ['talisman'];
    eng.talismanActive = false;
    eng.talismanPulseProgress = 0;
    eng.endingWalkTimer = 0;
    eng.endingDialogueFired = false;
    eng.fadeAlpha = 0;
    eng.transitionPhase = 'none';
    eng.pendingRoom = null;
    eng.creakRipples = [];
    eng.nearestInteractiveId = null;
    eng.secondaryInteractiveId = null;
    eng.nearbySignature = '';
    eng.lastCreakZoneIndex = -1;

    audioEngine.setRainAmbience(false);
    setRoomIndex(0);
    setInventory(['talisman']);
    setTalismanActive(false);
    setEndingCardVisible(false);
    setNearbyPrompts([]);
    setIsHidingUI(false);
    setIsSneakingUI(false);
    setIsRunningUI(false);
    setCanHideUI(false);
    setCanClimbUI(false);
    setIsClimbingUI(false);
    setTouchStealthLocked(false);
    setSelectedItemTip(null);
    eng.viewingDrawing = false;
    setViewingDrawing(false);

    openDialogue(INTRO_DIALOGUE);
  }, [openDialogue]);

  const openDrawingViewer = useCallback(() => {
    engineRef.current.keys.clear();
    engineRef.current.viewingDrawing = true;
    setViewingDrawing(true);
    setSelectedItemTip(null);
  }, []);

  const closeDrawingViewer = useCallback(() => {
    engineRef.current.viewingDrawing = false;
    setViewingDrawing(false);
  }, []);

  const toggleGraphicsMode = useCallback(() => {
    audioEngine.unlock();
    setGraphicsMode((prev) => {
      const next: GraphicsMode = prev === 'high' ? 'low' : 'high';
      engineRef.current.graphicsMode = next;
      return next;
    });
  }, []);

  const toggleMute = useCallback(() => {
    audioEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      return next;
    });
  }, []);

  const finishDialogue = useCallback(() => {
    const eng = engineRef.current;
    const post = eng.pendingPostDialogue;
    eng.pendingPostDialogue = null;
    setDialogueQueue([]);

    if (post?.type === 'transition') {
      eng.pendingRoom = { roomId: post.roomId, x: post.x, y: post.y };
      eng.transitionPhase = 'out';
      eng.gameState = 'TRANSITION';
      setGameState('TRANSITION');
      return;
    }

    if (post?.type === 'caught_reset') {
      eng.pendingRoom = { roomId: 1, x: ROOMS[1].spawnX };
      eng.transitionPhase = 'out';
      eng.gameState = 'TRANSITION';
      setGameState('TRANSITION');
      return;
    }

    if (post?.type === 'ending_card') {
      eng.gameState = 'ENDING';
      setGameState('ENDING');
      setEndingCardVisible(true);
      return;
    }

    eng.gameState = 'PLAYING';
    setGameState('PLAYING');
  }, []);

  const advanceDialogue = useCallback(() => {
    const currentLine = dialogueQueue[dialogueIndex];
    if (!currentLine) {
      finishDialogue();
      return;
    }
    if (typedChars < currentLine.text.length) {
      setTypedChars(currentLine.text.length);
      return;
    }
    if (dialogueIndex + 1 < dialogueQueue.length) {
      setDialogueIndex((i) => i + 1);
      setTypedChars(0);
    } else {
      finishDialogue();
    }
  }, [dialogueQueue, dialogueIndex, typedChars, finishDialogue]);

  const triggerInteraction = useCallback((overrideId?: string) => {
    const eng = engineRef.current;
    if (eng.gameState !== 'PLAYING') return;
    const id = overrideId ?? eng.nearestInteractiveId;
    if (!id) return;

    const roomObj = ROOMS[eng.roomIndex].interactives.find((o) => o.id === id);
    if (roomObj?.oneTime) {
      eng.flags[`done_${id}`] = true;
    }

    const result = resolveInteraction(id, eng.flags, eng.inventory);
    if (result.setFlags) {
      Object.assign(eng.flags, result.setFlags);
    }

    if (result.addItems || result.removeItems) {
      let nextInv = [...eng.inventory];
      if (result.removeItems) {
        nextInv = nextInv.filter((item) => !result.removeItems!.includes(item));
      }
      if (result.addItems) {
        for (const item of result.addItems) {
          if (!nextInv.includes(item)) nextInv.push(item);
        }
      }
      eng.inventory = nextInv;
      setInventory(nextInv);
    }

    if (result.sound === 'pickup') audioEngine.playPickup();
    if (result.sound === 'unlock') audioEngine.playUnlock();
    if (result.sound === 'talisman_fail') audioEngine.playTalismanFail();
    if (result.sound === 'pulse') audioEngine.playTalismanPulse();

    if (result.triggerEnding) {
      eng.talismanActive = true;
      eng.talismanPulseProgress = 0.001;
      eng.endingWalkTimer = 0;
      eng.endingDialogueFired = false;
      eng.gameState = 'ENDING';
      setTalismanActive(true);
      setGameState('ENDING');
      audioEngine.setRainAmbience(true);
      audioEngine.playTalismanPulse();
      return;
    }

    if (result.transitionToRoom) {
      if (result.dialogue.length > 0) {
        openDialogue(result.dialogue, {
          type: 'transition',
          ...result.transitionToRoom,
        });
      } else {
        eng.pendingRoom = result.transitionToRoom;
        eng.transitionPhase = 'out';
        eng.gameState = 'TRANSITION';
        setGameState('TRANSITION');
      }
      return;
    }

    if (result.dialogue.length > 0) {
      openDialogue(result.dialogue);
    }
  }, [openDialogue]);

  const triggerTalisman = useCallback(() => {
    const eng = engineRef.current;
    if (eng.gameState !== 'PLAYING') return;
    audioEngine.playTalismanFail();
    openDialogue(TALISMAN_FAIL_DIALOGUE);
  }, [openDialogue]);

  const triggerJump = useCallback(() => {
    const eng = engineRef.current;
    if (eng.gameState !== 'PLAYING') return;
    if (!eng.player.onGround && !eng.player.isClimbing) return;
    eng.player.isHiding = false;
    eng.player.isClimbing = false;
    eng.player.onGround = false;
    eng.player.vy = -425;
    setIsHidingUI(false);
    setIsClimbingUI(false);
    audioEngine.playFootstep(false, true);
  }, []);

  // Typewriter timer
  useEffect(() => {
    if (gameState !== 'DIALOGUE' && gameState !== 'CAUGHT') return;
    const line = dialogueQueue[dialogueIndex];
    if (!line || typedChars >= line.text.length) return;

    const timer = window.setTimeout(() => {
      setTypedChars((c) => {
        const next = c + 1;
        if (next % 3 === 0) audioEngine.playTypeTick();
        return next;
      });
    }, 22);

    return () => window.clearTimeout(timer);
  }, [gameState, dialogueQueue, dialogueIndex, typedChars]);

  // Keyboard bindings (Side-Scroller: A/D walk, Space jump, Up/Down climb, Shift crouch/hide, W/E interact, Q talisman)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      audioEngine.unlock();
      const key = e.key.toLowerCase();

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'g' && !e.repeat) {
        toggleGraphicsMode();
        return;
      }

      const eng = engineRef.current;

      if (eng.viewingDrawing) {
        if ((key === 'escape' || key === 'e' || key === 'w' || key === ' ' || key === 'enter') && !e.repeat) {
          closeDrawingViewer();
        }
        return;
      }

      if (eng.gameState === 'DIALOGUE' || eng.gameState === 'CAUGHT') {
        if ((key === 'e' || key === 'w' || key === ' ' || key === 'enter') && !e.repeat) {
          advanceDialogue();
        }
        return;
      }

      if (eng.gameState === 'PLAYING') {
        if (key === ' ' && !e.repeat) {
          triggerJump();
          return;
        }
        if ((key === 'e' || key === 'enter') && !e.repeat) {
          triggerInteraction();
          return;
        }
        if (key === 'w' && !e.repeat && eng.nearestInteractiveId) {
          triggerInteraction();
          return;
        }
        if (key === 'f' && !e.repeat && eng.secondaryInteractiveId) {
          triggerInteraction(eng.secondaryInteractiveId);
          return;
        }
        if (key === 'q' && !e.repeat) {
          triggerTalisman();
          return;
        }
        if (
          key === 'a' ||
          key === 'd' ||
          key === 'w' ||
          key === 's' ||
          key === 'arrowleft' ||
          key === 'arrowright' ||
          key === 'arrowup' ||
          key === 'arrowdown' ||
          key === 'shift'
        ) {
          eng.keys.add(key);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current.keys.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      engineRef.current.keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    advanceDialogue,
    closeDrawingViewer,
    toggleGraphicsMode,
    triggerInteraction,
    triggerJump,
    triggerTalisman,
  ]);

  // Main 60fps Side-Scroller Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const eng = engineRef.current;
      const room = ROOMS[eng.roomIndex];

      // 1. Update Room Transitions
      if (eng.gameState === 'TRANSITION') {
        if (eng.transitionPhase === 'out') {
          eng.fadeAlpha = Math.min(1, eng.fadeAlpha + dt * 2.8);
          if (eng.fadeAlpha >= 1 && eng.pendingRoom) {
            const target = eng.pendingRoom;
            const nextRoom = ROOMS[target.roomId];
            const spawnX = target.x ?? nextRoom.spawnX;
            const spawnY = target.y ?? GROUND_Y;
            eng.roomIndex = target.roomId;
            eng.player.x = spawnX;
            eng.player.y = spawnY;
            eng.player.vy = 0;
            eng.player.onGround = true;
            eng.player.isClimbing = false;
            eng.player.climbFrame = 0;
            eng.player.climbTimer = 0;
            eng.player.canClimbHere = false;
            eng.player.facing = nextRoom.spawnFacing;
            eng.player.walkFrame = 0;
            eng.player.isHiding = false;
            eng.player.hidingKind = null;
            eng.player.isSneaking = false;
            eng.player.isRunning = false;
            eng.touchStealthLocked = false;
            eng.cameraX = clampCameraX(spawnX, nextRoom.width);
            eng.caretaker = createCaretakerForRoom(target.roomId);
            eng.creakRipples = [];
            eng.lastCreakZoneIndex = -1;
            setRoomIndex(target.roomId);
            setIsHidingUI(false);
            setIsSneakingUI(false);
            setIsRunningUI(false);
            setCanClimbUI(false);
            setIsClimbingUI(false);
            setTouchStealthLocked(false);
            audioEngine.setRainAmbience(Boolean(nextRoom.hasRain));
            eng.pendingRoom = null;
            eng.transitionPhase = 'in';
          }
        } else if (eng.transitionPhase === 'in') {
          eng.fadeAlpha = Math.max(0, eng.fadeAlpha - dt * 2.5);
          if (eng.fadeAlpha <= 0) {
            eng.transitionPhase = 'none';
            if (eng.roomIndex === 3 && !eng.flags.foyer_supply_note) {
              eng.flags.foyer_supply_note = true;
              openDialogue(FOYER_ARRIVAL_DIALOGUE);
            } else {
              eng.gameState = 'PLAYING';
              setGameState('PLAYING');
            }
          }
        }
      }

      // 2. Update Ending Cutscene (Steps into the opened grand foyer archway as talisman pulses)
      if (eng.gameState === 'ENDING' && !eng.endingDialogueFired) {
        eng.endingWalkTimer += dt;
        eng.talismanPulseProgress = Math.min(1, eng.endingWalkTimer / 1.9);
        eng.player.y = GROUND_Y;
        eng.player.vy = 0;
        eng.player.onGround = true;
        eng.player.isClimbing = false;
        const gateCenterX = 532;
        const distToGate = gateCenterX - eng.player.x;
        if (Math.abs(distToGate) > 4) {
          eng.player.x += Math.sign(distToGate) * Math.min(Math.abs(distToGate), dt * 62);
          eng.player.facing = distToGate > 0 ? 'right' : 'left';
          eng.player.walkTimer += dt;
          if (eng.player.walkTimer > 0.16) {
            eng.player.walkTimer = 0;
            eng.player.walkFrame = (eng.player.walkFrame + 1) % 4;
          }
        } else {
          eng.player.walkFrame = 0;
        }
        const targetCam = clampCameraX(eng.player.x, room.width);
        eng.cameraX += (targetCam - eng.cameraX) * Math.min(1, dt * 6);

        if (eng.endingWalkTimer >= 1.85) {
          eng.endingDialogueFired = true;
          openDialogue(getEndingCutsceneDialogue(eng.flags), { type: 'ending_card' }, 'DIALOGUE');
        }
      }

      // 3. Update Side-Scroller Gameplay (Horizontal Movement, Jump/Gravity, Climbing, Hiding, Stealth AI)
      if (eng.gameState === 'PLAYING' && !eng.viewingDrawing) {
        const prevClimbing = eng.player.isClimbing;
        let dx = 0;
        if (eng.keys.has('a') || eng.keys.has('arrowleft')) dx -= 1;
        if (eng.keys.has('d') || eng.keys.has('arrowright')) dx += 1;

        // S abaixa/furtiva (tem prioridade sobre Shift para garantir esconderijo seguro)
        const sneaking = eng.keys.has('s') || eng.touchStealthLocked;
        const wantsRun = !sneaking && eng.keys.has('shift');
        const runningActive =
          wantsRun && dx !== 0 && eng.player.onGround && !eng.player.isClimbing;

        if (sneaking !== eng.player.isSneaking) {
          eng.player.isSneaking = sneaking;
          setIsSneakingUI(sneaking);
        }
        if (runningActive !== eng.player.isRunning) {
          eng.player.isRunning = runningActive;
          setIsRunningUI(runningActive);
        }

        const climbZone = findClimbZoneAt(room.climbZones, eng.player.x);
        const canClimb = Boolean(climbZone);
        if (canClimb !== eng.player.canClimbHere) {
          eng.player.canClimbHere = canClimb;
          setCanClimbUI(canClimb);
        }

        const wantUp =
          eng.keys.has('arrowup') || (eng.keys.has('w') && !eng.nearestInteractiveId);
        // ArrowDown inicia descida no topo de escada/plataforma; S só desce se já estiver escalando (para S agachar livremente no topo)
        const wantDown =
          eng.keys.has('arrowdown') || (eng.keys.has('s') && eng.player.isClimbing);

        // Start climbing when pressing Up/Down inside a climbable ladder/crate/stair zone
        if (!eng.player.isClimbing && climbZone) {
          if (wantUp && eng.player.y > climbZone.topY + 2) {
            eng.player.isClimbing = true;
            eng.player.vy = 0;
            eng.player.onGround = false;
            eng.player.isHiding = false;
          } else if (
            wantDown &&
            eng.player.y < GROUND_Y - 2 &&
            eng.player.y >= climbZone.topY - 4
          ) {
            eng.player.isClimbing = true;
            eng.player.vy = 0;
            eng.player.onGround = false;
            eng.player.isHiding = false;
          }
        }

        // Horizontal movement
        if (dx !== 0) {
          eng.player.facing = dx > 0 ? 'right' : 'left';
          const speed = eng.player.isClimbing
            ? 88
            : sneaking
            ? 90
            : wantsRun
            ? 340
            : 176;
          const minX = 44;
          const maxX = room.width - 44;
          eng.player.x = Math.max(minX, Math.min(maxX, eng.player.x + dx * speed * dt));

          if (eng.player.isClimbing) {
            // If walking off the horizontal bounds of a ladder, release climb into gravity
            if (!findClimbZoneAt(room.climbZones, eng.player.x)) {
              eng.player.isClimbing = false;
              eng.player.onGround = false;
            }
          } else if (eng.player.onGround) {
            eng.player.walkTimer += dt * (sneaking ? 0.68 : wantsRun ? 1.95 : 1);
            if (eng.player.walkTimer >= 0.13) {
              eng.player.walkTimer = 0;
              eng.player.walkFrame = (eng.player.walkFrame + 1) % 4;
            }

            // Creaking floorboards only trigger when walking/running along GROUND_Y
            const onMainFloor = eng.player.y >= GROUND_Y - 2;
            const creakIdx = onMainFloor
              ? room.creakZones.findIndex((cz) => eng.player.x >= cz.x1 && eng.player.x <= cz.x2)
              : -1;
            const onCreak = creakIdx !== -1;

            eng.player.stepSoundAccum += dt * (sneaking ? 0.62 : wantsRun ? 1.75 : 1);
            if (eng.player.stepSoundAccum >= 0.27) {
              eng.player.stepSoundAccum = 0;
              audioEngine.playFootstep(onCreak, sneaking, wantsRun);

              // Correr gera muito barulho: ondas sonoras visíveis e atrai a Cuidadora à distância
              if (wantsRun) {
                if (eng.creakRipples.length < 10) {
                  eng.creakRipples.push({ x: eng.player.x, y: eng.player.y + 4, age: 0 });
                }
                if (eng.caretaker && Math.abs(eng.player.x - eng.caretaker.x) <= 520) {
                  eng.caretaker.investigateX = eng.player.x;
                  eng.caretaker.alertTimer = Math.max(eng.caretaker.alertTimer, 3.4);
                }
              }
            }

            if (onCreak && !sneaking && eng.lastCreakZoneIndex !== creakIdx) {
              eng.lastCreakZoneIndex = creakIdx;
              eng.creakRipples.push({ x: eng.player.x, y: GROUND_Y + 12, age: 0 });
              if (eng.caretaker) {
                eng.caretaker.investigateX = eng.player.x;
                eng.caretaker.alertTimer = wantsRun ? 4.0 : 2.8;
              }
            } else if (!onCreak) {
              eng.lastCreakZoneIndex = -1;
            }
          }
        } else {
          eng.player.walkFrame = 0;
          eng.player.walkTimer = 0;
        }

        // Vertical physics: Climbing vs Gravity & One-Way Platforms
        const activeClimb = findClimbZoneAt(room.climbZones, eng.player.x);
        if (eng.player.isClimbing && activeClimb) {
          let climbDir = 0;
          if (wantUp) climbDir -= 1;
          if (wantDown) climbDir += 1;

          if (climbDir !== 0) {
            eng.player.y += climbDir * 122 * dt;
            eng.player.climbTimer += dt;
            if (eng.player.climbTimer >= 0.14) {
              eng.player.climbTimer = 0;
              eng.player.climbFrame = (eng.player.climbFrame + 1) % 4;
            }
            eng.player.stepSoundAccum += dt * 0.85;
            if (eng.player.stepSoundAccum >= 0.28) {
              eng.player.stepSoundAccum = 0;
              audioEngine.playFootstep(false, true);
            }
          }

          if (eng.player.y <= activeClimb.topY) {
            eng.player.y = activeClimb.topY;
            if (wantUp) {
              eng.player.isClimbing = false;
              eng.player.onGround = true;
              eng.player.vy = 0;
            }
          } else if (eng.player.y >= GROUND_Y) {
            eng.player.y = GROUND_Y;
            eng.player.isClimbing = false;
            eng.player.onGround = true;
            eng.player.vy = 0;
          }
        } else {
          eng.player.isClimbing = false;
          // Walk on elevated platforms & diagonal ramps (ramps never auto-grab from GROUND_Y so walking straight goes to Kitchen)
          if (eng.player.onGround && eng.player.y < GROUND_Y - 1) {
            const ramp = findSupportingRamp(room.ramps, eng.player.x, eng.player.y);
            const strictPlat = room.platforms.find(
              (p) =>
                eng.player.x >= p.x &&
                eng.player.x <= p.x + p.w &&
                Math.abs(eng.player.y - p.topY) <= 6
            );
            const plat =
              strictPlat ?? findSupportingPlatform(room.platforms, eng.player.x, eng.player.y);

            if (strictPlat && (!ramp || eng.player.x >= ramp.x2)) {
              eng.player.y = strictPlat.topY;
            } else if (ramp) {
              eng.player.y = getRampYAt(ramp, eng.player.x);
            } else if (plat) {
              eng.player.y = plat.topY;
            } else if (GROUND_Y - eng.player.y <= 14) {
              eng.player.y = GROUND_Y;
            } else {
              eng.player.onGround = false;
            }
          }

          if (!eng.player.onGround) {
            const prevY = eng.player.y;
            eng.player.vy += 1120 * dt;
            eng.player.y += eng.player.vy * dt;

            if (eng.player.vy >= 0) {
              let landed = false;
              for (const plat of room.platforms) {
                if (
                  eng.player.x >= plat.x - 8 &&
                  eng.player.x <= plat.x + plat.w + 8 &&
                  prevY <= plat.topY + 6 &&
                  eng.player.y >= plat.topY
                ) {
                  eng.player.y = plat.topY;
                  eng.player.vy = 0;
                  eng.player.onGround = true;
                  audioEngine.playFootstep(false, true);
                  landed = true;
                  break;
                }
              }

              if (!landed && room.ramps) {
                for (const ramp of room.ramps) {
                  if (eng.player.x >= ramp.x1 - 4 && eng.player.x <= ramp.x2 + 4) {
                    const ry = getRampYAt(ramp, eng.player.x);
                    if (prevY <= ry + 10 && eng.player.y >= ry) {
                      eng.player.y = ry;
                      eng.player.vy = 0;
                      eng.player.onGround = true;
                      audioEngine.playFootstep(false, true);
                      break;
                    }
                  }
                }
              }
            }

            if (eng.player.y >= GROUND_Y) {
              eng.player.y = GROUND_Y;
              eng.player.vy = 0;
              eng.player.onGround = true;
              const creakIdx = room.creakZones.findIndex(
                (cz) => eng.player.x >= cz.x1 && eng.player.x <= cz.x2
              );
              const onCreak = creakIdx !== -1;
              audioEngine.playFootstep(onCreak, sneaking, wantsRun);
              if ((onCreak || wantsRun) && !sneaking) {
                if (onCreak) eng.lastCreakZoneIndex = creakIdx;
                eng.creakRipples.push({ x: eng.player.x, y: GROUND_Y + 12, age: 0 });
                if (eng.caretaker && (onCreak || Math.abs(eng.player.x - eng.caretaker.x) <= 520)) {
                  eng.caretaker.investigateX = eng.player.x;
                  eng.caretaker.alertTimer = wantsRun ? 3.8 : 2.8;
                }
              }
            }
          }
        }

        if (eng.player.isClimbing !== prevClimbing) {
          setIsClimbingUI(eng.player.isClimbing);
        }

        // Smooth horizontal camera scrolling (tracks faster while sprinting)
        const targetCam = clampCameraX(eng.player.x, room.width);
        eng.cameraX += (targetCam - eng.cameraX) * Math.min(1, dt * (wantsRun ? 11.5 : 8.5));

        // Hiding behind background furniture or shadow alcove (only when on floor & crouched)
        const hidingProp =
          eng.player.y >= GROUND_Y - 8 ? findHidingPropAt(room.props, eng.player.x) : null;
        const canHide = Boolean(hidingProp);
        const hidingNow = Boolean(
          hidingProp && sneaking && eng.player.onGround && !eng.player.isClimbing
        );

        if (canHide !== eng.player.canHideHere) {
          eng.player.canHideHere = canHide;
          setCanHideUI(canHide);
        }
        eng.player.hidingKind = hidingProp ? hidingProp.kind : null;

        if (hidingNow !== eng.player.isHiding) {
          eng.player.isHiding = hidingNow;
          setIsHidingUI(hidingNow);
        }

        // Nearby Interactive Objects check (supports multiple desk options cleanly)
        const nearby: Array<{ id: string; prompt: string; dist: number }> = [];
        for (const obj of room.interactives) {
          if (obj.oneTime && eng.flags[`done_${obj.id}`]) continue;
          if (obj.id === 'courtyard_keys' && eng.flags.got_master_key) continue;
          if (
            obj.triggerY !== undefined &&
            Math.abs(eng.player.y - obj.triggerY) > (obj.maxYDist ?? 56)
          ) {
            continue;
          }
          const d = Math.abs(eng.player.x - obj.x);
          if (d <= obj.radius) {
            nearby.push({ id: obj.id, prompt: obj.prompt, dist: d });
          }
        }
        nearby.sort((a, b) => a.dist - b.dist);
        const sig = nearby.map((n) => n.id).join('|');
        eng.nearestInteractiveId = nearby[0]?.id ?? null;
        eng.secondaryInteractiveId = nearby[1]?.id ?? null;
        if (sig !== eng.nearbySignature) {
          eng.nearbySignature = sig;
          setNearbyPrompts(nearby.map(({ id, prompt }) => ({ id, prompt })));
        }

        // Caretaker Horizontal Patrol & Lantern Cone Detection
        if (eng.caretaker) {
          const c = eng.caretaker;
          if (c.alertTimer > 0 && c.investigateX !== null) {
            c.alertTimer -= dt;
            const adx = c.investigateX - c.x;
            if (Math.abs(adx) > 36) {
              c.facing = adx > 0 ? 'right' : 'left';
              const step = Math.min(Math.abs(adx), c.speed * 1.24 * dt);
              c.x = Math.max(
                c.minX,
                Math.min(c.maxX, c.x + Math.sign(adx) * step)
              );
              c.walkTimer += dt;
              if (c.walkTimer > 0.15) {
                c.walkTimer = 0;
                c.walkFrame = (c.walkFrame + 1) % 4;
              }
            } else {
              c.walkFrame = 0;
            }
          } else {
            c.investigateX = null;
            if (c.waitTimer > 0) {
              c.waitTimer -= dt;
              c.walkFrame = 0;
              if (c.waitTimer <= 0) {
                c.facing = c.facing === 'right' ? 'left' : 'right';
              }
            } else {
              const targetX = c.facing === 'right' ? c.maxX : c.minX;
              const diff = targetX - c.x;
              if (Math.abs(diff) <= 3) {
                c.x = targetX;
                c.waitTimer = 0.72;
                c.walkFrame = 0;
              } else {
                c.x += Math.sign(diff) * c.speed * dt;
                c.walkTimer += dt;
                if (c.walkTimer > 0.18) {
                  c.walkTimer = 0;
                  c.walkFrame = (c.walkFrame + 1) % 4;
                }
              }
            }
          }

          // Horizontal lantern cone + close contact check (ignored if hiding behind cover or perched high atop wardrobe)
          if (!eng.player.isHiding && eng.player.y > 368) {
            const dirSign = c.facing === 'right' ? 1 : -1;
            const forwardDist = (eng.player.x - c.x) * dirSign;
            const inLanternCone = forwardDist >= 8 && forwardDist <= 258;
            const bumpedBody = Math.abs(eng.player.x - c.x) < 22;
            if (inLanternCone || bumpedBody) {
              audioEngine.playCaughtAlert();
              openDialogue(CAUGHT_DIALOGUE, { type: 'caught_reset' }, 'CAUGHT');
            }
          }
        }
      }

      // Update Particles (creak ripples, rain, floating dust)
      eng.creakRipples = eng.creakRipples
        .map((r) => ({ ...r, age: r.age + dt }))
        .filter((r) => r.age < 0.9);

      if (room.hasRain) {
        for (const drop of eng.rainDrops) {
          drop.y += drop.speed * dt;
          drop.x -= 65 * dt;
          if (drop.y > CANVAS_HEIGHT) {
            drop.y = -20;
            drop.x = Math.random() * (CANVAS_WIDTH + 90);
          }
        }
      }

      for (const m of eng.dustMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 0) m.y = GROUND_Y + 20;
        if (m.x < 0) m.x = CANVAS_WIDTH;
        if (m.x > CANVAS_WIDTH) m.x = 0;
      }

      // ======================================================================
      // RENDERING PIPELINE (2D SIDE-SCROLLER)
      // ======================================================================
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#05070a';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        const camX = eng.cameraX;
        const crouching = eng.player.isSneaking && eng.player.onGround && !eng.player.isClimbing;
        let playerPose: PlayerPose = 'normal';
        let animFrame = eng.player.walkFrame;
        if (eng.player.isClimbing) {
          playerPose = 'climb';
          animFrame = eng.player.climbFrame;
        } else if (!eng.player.onGround) {
          playerPose = eng.player.vy < 0 ? 'jump_up' : 'jump_fall';
          animFrame = 0;
        } else if (crouching) {
          playerPose = 'crouch';
        } else if (eng.player.isRunning) {
          playerPose = 'run';
        }

        const pScreenX = eng.player.x - camX;
        const pDrawW = 104;
        const pDrawH = 130;
        const pScale = pDrawW / 64;
        const pFootAdjust = eng.graphicsMode === 'low' ? 4 : 0;
        const pDrawX = Math.floor(pScreenX - pDrawW / 2);
        const pDrawY = Math.floor(eng.player.y - 122 + pFootAdjust);

        // 1. Back wall (HD generated room artwork or 8-bit fallback), floor at GROUND_Y=530, creak planks
        drawSideBackdrop(ctx, room, eng.graphicsMode, camX);

        // 2. Background props (shadow alcoves, ladders, missing items, office right exit, foyer gate)
        const backProps = room.props.filter(
          (p) => !p.isHidingSpot || p.kind === 'shadow_alcove'
        );
        const solidCoverProps = room.props.filter(
          (p) => p.isHidingSpot && p.kind !== 'shadow_alcove'
        );

        for (const prop of backProps) {
          const sx = prop.x - camX;
          if (sx + prop.w < -40 || sx > CANVAS_WIDTH + 40) continue;
          drawSideProp(ctx, prop, sx, eng.graphicsMode, now, eng.flags, room.id);
        }

        // 3. Creak ripples on floor planks
        for (const rip of eng.creakRipples) {
          const rx = rip.x - camX;
          const alpha = Math.max(0, 1 - rip.age / 0.9);
          ctx.strokeStyle = `rgba(250, 204, 21, ${alpha * 0.72})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(rx, rip.y, 10 + rip.age * 52, 4 + rip.age * 16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const playerSprite = getPlayerSprite(
          eng.graphicsMode,
          eng.player.facing,
          animFrame,
          playerPose,
          eng.talismanActive
        );

        const hidingBehindSolidCover =
          eng.player.isHiding && eng.player.hidingKind !== 'shadow_alcove';

        // 4A. If hiding behind solid furniture (wardrobe/crates), draw her behind them
        if (hidingBehindSolidCover) {
          ctx.save();
          ctx.globalAlpha = 0.72;
          ctx.drawImage(playerSprite, pDrawX, pDrawY, pDrawW, pDrawH);
          ctx.restore();
        }

        // 4B. Solid foreground cover props (wardrobes, crate stacks)
        for (const prop of solidCoverProps) {
          const sx = prop.x - camX;
          if (sx + prop.w < -40 || sx > CANVAS_WIDTH + 40) continue;
          drawSideProp(ctx, prop, sx, eng.graphicsMode, now, eng.flags, room.id);
        }

        // Subtle silhouette hint so player always sees her position behind solid cover
        if (hidingBehindSolidCover) {
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.drawImage(playerSprite, pDrawX, pDrawY, pDrawW, pDrawH);
          ctx.restore();
        }

        // 5. Sparkles on interactives (world -> screen X)
        for (const obj of room.interactives) {
          if (!obj.sparkleColor) continue;
          if (obj.id === 'nightstand_drawing' && eng.flags.got_drawing) continue;
          if (obj.id === 'teddy_bear' && eng.flags.got_hairpin) continue;
          if (obj.id === 'courtyard_keys' && eng.flags.got_master_key) continue;
          if (obj.id === 'kitchen_bread' && eng.flags.got_bread) continue;
          if (obj.id === 'kitchen_apple' && eng.flags.got_apple) continue;
          if (obj.id === 'infirmary_supplies' && eng.flags.got_medical_supplies) continue;
          if (obj.id === 'nurse_note' && eng.flags.read_nurse_note) continue;
          const sx = obj.x - camX;
          if (sx < -20 || sx > CANVAS_WIDTH + 20) continue;
          const pulse = 0.45 + Math.sin(now * 0.006 + obj.x) * 0.45;
          ctx.fillStyle = obj.sparkleColor;
          ctx.globalAlpha = pulse;
          ctx.fillRect(Math.floor(sx - 3), Math.floor(obj.y - 12), 6, 6);
          ctx.fillRect(Math.floor(sx - 6), Math.floor(obj.y - 10), 12, 2);
          ctx.globalAlpha = 1;
        }

        // Dynamic projected shadow on ground/platform/ramp beneath her while jumping
        if (!eng.player.onGround && !eng.player.isClimbing) {
          let shadowGroundY = GROUND_Y;
          for (const plat of room.platforms) {
            if (
              eng.player.x >= plat.x - 8 &&
              eng.player.x <= plat.x + plat.w + 8 &&
              plat.topY >= eng.player.y - 2 &&
              plat.topY < shadowGroundY
            ) {
              shadowGroundY = plat.topY;
            }
          }
          if (room.ramps) {
            for (const ramp of room.ramps) {
              if (eng.player.x >= ramp.x1 - 4 && eng.player.x <= ramp.x2 + 4) {
                const ry = getRampYAt(ramp, eng.player.x);
                if (ry >= eng.player.y - 2 && ry < shadowGroundY) {
                  shadowGroundY = ry;
                }
              }
            }
          }
          const heightAbove = Math.max(0, shadowGroundY - eng.player.y);
          const shadowScale = Math.max(0.35, 1 - heightAbove / 140);
          ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * shadowScale})`;
          ctx.beginPath();
          ctx.ellipse(pScreenX, shadowGroundY + 2, 18 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 6. Player in front (normal, crouched inside shadow alcove, jumping, or climbing)
        if (!hidingBehindSolidCover) {
          ctx.save();
          if (eng.player.isHiding) {
            ctx.globalAlpha = 0.42;
          }
          ctx.drawImage(playerSprite, pDrawX, pDrawY, pDrawW, pDrawH);
          ctx.restore();
        }

        // 7. Caretaker Patrol Sprite in corridor
        if (eng.caretaker) {
          const care = eng.caretaker;
          const cScreenX = care.x - camX;
          const careSprite = getCaretakerSprite(
            eng.graphicsMode,
            care.facing,
            care.walkFrame
          );
          const careFootAdjust = eng.graphicsMode === 'low' ? 11 : 0;
          const cDrawW = 104;
          const cDrawH = 169;
          const cDrawX = Math.floor(cScreenX - cDrawW / 2);
          const cDrawY = Math.floor(GROUND_Y - 159 + careFootAdjust);
          ctx.drawImage(careSprite, cDrawX, cDrawY, cDrawW, cDrawH);

          if (care.alertTimer > 0) {
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(Math.floor(cScreenX - 3), cDrawY - 18, 6, 12);
            ctx.fillRect(Math.floor(cScreenX - 3), cDrawY - 3, 6, 5);
          }
        }

        // 8. Offscreen Dynamic Lighting (Moonlight shafts, soft halo, Caretaker horizontal lantern)
        lightingRef.current?.render(ctx, {
          cameraX: camX,
          ambientDarkness: room.ambientDarkness,
          playerX: eng.player.x,
          playerY: eng.player.y - (crouching ? 42 : 62),
          isHiding: eng.player.isHiding,
          talismanPulseProgress: eng.talismanPulseProgress,
          lights: room.lights,
          caretaker: eng.caretaker,
          timeMs: now,
        });

        // 9. Glowing yellow eye in profile piercing the darkness when not hidden or climbing
        if (!eng.player.isHiding && playerPose !== 'climb') {
          const walkCycle = eng.player.walkFrame % 4;
          const bob =
            playerPose === 'jump_up'
              ? -2
              : playerPose === 'jump_fall'
              ? -1
              : walkCycle === 1 || walkCycle === 3
              ? playerPose === 'run'
                ? -2
                : -1
              : 0;
          const isLow = eng.graphicsMode === 'low';
          const crouchShiftY = crouching
            ? isLow
              ? 12
              : 13
            : playerPose === 'run' && !isLow
            ? 2
            : 0;
          const leanX = crouching
            ? 3
            : playerPose === 'run'
            ? 2
            : playerPose === 'jump_up'
            ? 1
            : playerPose === 'jump_fall'
            ? -1
            : 0;
          const baseEyeOff = isLow ? 8 : 5;
          const eyeX =
            eng.player.facing === 'right'
              ? Math.floor(pScreenX + (baseEyeOff + leanX) * pScale)
              : Math.floor(pScreenX - (baseEyeOff + 3 + leanX) * pScale);
          const eyeY = Math.floor(pDrawY + ((isLow ? 16 : 18) + bob + crouchShiftY) * pScale);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
          ctx.fillRect(eyeX, eyeY, 4, 3);
        }

        // 10. Atmospheric Rain (Sala 4) & Dust Motes
        if (room.hasRain) {
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (const drop of eng.rainDrops) {
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - 3, drop.y + drop.len);
          }
          ctx.stroke();
        }

        ctx.fillStyle = '#CBD5E1';
        for (const m of eng.dustMotes) {
          ctx.globalAlpha = m.alpha;
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 2, 2);
        }
        ctx.globalAlpha = 1;

        // 11. Overhead Status / Prompt Badge
        if (eng.gameState === 'PLAYING') {
          const headTopY = crouching ? pDrawY + 10 : pDrawY - 2;
          if (eng.player.isHiding) {
            ctx.fillStyle = 'rgba(9, 13, 22, 0.9)';
            ctx.fillRect(Math.floor(pScreenX - 38), headTopY - 18, 76, 18);
            ctx.strokeStyle = '#34D399';
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.floor(pScreenX - 38), headTopY - 18, 76, 18);
            ctx.fillStyle = '#6EE7B7';
            ctx.font = '11px "Pixelify Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('ESCONDIDA', Math.floor(pScreenX), headTopY - 5);
          } else if (eng.nearestInteractiveId) {
            const bounce = Math.round(Math.sin(now * 0.008) * 3);
            const ix = Math.floor(pScreenX);
            const iy = Math.floor(headTopY - 10 + bounce);
            ctx.fillStyle = '#090D16';
            ctx.fillRect(ix - 18, iy - 12, 36, 20);
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 2;
            ctx.strokeRect(ix - 18, iy - 12, 36, 20);
            ctx.fillStyle = '#FACC15';
            ctx.font = 'bold 12px "Pixelify Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('W/E', ix, iy + 3);
          } else if (eng.player.canHideHere && eng.caretaker && eng.player.y >= GROUND_Y - 8) {
            ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
            ctx.fillRect(Math.floor(pScreenX - 42), headTopY - 18, 84, 18);
            ctx.strokeStyle = '#64748B';
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.floor(pScreenX - 42), headTopY - 18, 84, 18);
            ctx.fillStyle = '#E2E8F0';
            ctx.font = '10px "Pixelify Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('S: ESCONDER', Math.floor(pScreenX), headTopY - 5);
          } else if (eng.player.canClimbHere && !eng.player.isClimbing) {
            ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
            ctx.fillRect(Math.floor(pScreenX - 44), headTopY - 18, 88, 18);
            ctx.strokeStyle = '#94A3B8';
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.floor(pScreenX - 44), headTopY - 18, 88, 18);
            ctx.fillStyle = '#FDE68A';
            ctx.font = '10px "Pixelify Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('▲ / ▼: ESCALAR', Math.floor(pScreenX), headTopY - 5);
          }
        }

        // 12. Room transition fade curtain
        if (eng.fadeAlpha > 0) {
          ctx.fillStyle = `rgba(5, 7, 10, ${eng.fadeAlpha})`;
          ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [openDialogue]);

  // Touch / Mouse fallback helpers
  const holdKey = (k: string, down: boolean) => {
    audioEngine.unlock();
    if (down) {
      engineRef.current.keys.add(k);
    } else {
      engineRef.current.keys.delete(k);
    }
  };

  const toggleTouchStealth = () => {
    audioEngine.unlock();
    setTouchStealthLocked((prev) => {
      const next = !prev;
      engineRef.current.touchStealthLocked = next;
      return next;
    });
  };

  const currentRoom = ROOMS[roomIndex];
  const currentDialogue = dialogueQueue[dialogueIndex];
  const visibleDialogueText = currentDialogue
    ? currentDialogue.text.slice(0, typedChars)
    : '';

  return (
    <div className="min-h-screen bg-[#05070a] text-[#f1ece6] flex flex-col items-center justify-center px-4 py-3">
      {/* Compact Functional Top Bar */}
      <header className="w-full max-w-[min(800px,calc((100vh-132px)*4/3))] flex flex-wrap items-center justify-between gap-4 pb-2.5 border-b border-slate-800/80 mb-2.5">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-gothic text-xl sm:text-2xl font-bold tracking-wide text-[#f1ece6] whitespace-nowrap">
            Ecos do Outro Lado
          </h1>
          <span className="text-xs text-slate-400 font-code truncate">
            {gameState === 'TITLE_MENU'
              ? 'Episódio 1 · A Fuga do Orfanato'
              : `${currentRoom.name} · ${currentRoom.subtitle}`}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleGraphicsMode}
            className="px-3 py-1.5 text-xs font-code bg-[#0f172a] hover:bg-[#1e293b] border border-slate-700 text-amber-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Alternar modo gráfico (Tecla G)"
          >
            [G] {graphicsMode === 'high' ? 'HD Pixel Art' : '8-bit Retrô'}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            className="p-2 bg-[#0f172a] hover:bg-[#1e293b] border border-slate-700 text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {gameState !== 'TITLE_MENU' && (
            <button
              type="button"
              onClick={startNewGame}
              className="px-3 py-1.5 text-xs font-code bg-[#0f172a] hover:bg-[#1e293b] border border-slate-700 text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          )}
        </div>
      </header>

      {/* Main 800x600 Side-Scroller Stage */}
      <main className="relative w-full max-w-[min(800px,calc((100vh-132px)*4/3))] aspect-[4/3] bg-[#05070a] border border-slate-800 shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden">
        <canvas
          id="gameCanvas"
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block pixelated"
        />

        {/* Top Stage HUD Row: Inventory (Left) + Controls/Status Hint (Right), guaranteed non-overlapping */}
        {gameState !== 'TITLE_MENU' && (
          <div className="absolute top-2.5 inset-x-2.5 flex items-start justify-between gap-2 z-10 pointer-events-none">
            <div className="flex flex-col gap-1.5 shrink-0 pointer-events-auto">
              <div className="flex items-center gap-1 bg-[#090d16]/90 border border-slate-700/90 p-1">
                {Array.from({ length: 7 }).map((_, slotIdx) => {
                  const itemId = inventory[slotIdx];
                  const item = itemId ? ITEM_CATALOG[itemId] : null;
                  const isSelected = itemId && selectedItemTip === itemId;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => {
                        if (!itemId) return;
                        if (itemId === 'talisman' && gameState === 'PLAYING') {
                          triggerTalisman();
                        } else {
                          setSelectedItemTip((prev) => (prev === itemId ? null : itemId));
                        }
                      }}
                      title={item ? `${item.name}: ${item.description}` : 'Slot vazio'}
                      className={`relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center border transition-colors ${
                        item
                          ? isSelected
                            ? 'bg-[#1e293b] border-amber-400 cursor-pointer'
                            : 'bg-[#0f172a] border-slate-600 hover:border-amber-300 cursor-pointer'
                          : 'bg-[#070a12] border-slate-800/80 cursor-default'
                      }`}
                    >
                      {itemId && (
                        <ItemIcon
                          id={itemId}
                          active={itemId === 'talisman' ? talismanActive : false}
                        />
                      )}
                      {itemId === 'bread' && (
                        <span className="absolute -bottom-1 -right-1 px-1 bg-[#090d16] border border-amber-400/80 text-[8px] font-code text-amber-300 leading-tight">
                          ×3
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedItemTip && (
                <div className="max-w-[260px] bg-[#090d16]/95 border border-slate-700 px-2.5 py-2 text-xs text-slate-200 shadow-lg">
                  <p className="font-semibold text-amber-300">{ITEM_CATALOG[selectedItemTip].name}</p>
                  <p className="text-slate-300 mt-0.5 leading-snug">
                    {ITEM_CATALOG[selectedItemTip].description}
                  </p>
                  {selectedItemTip === 'drawing' && (
                    <button
                      type="button"
                      onClick={openDrawingViewer}
                      className="mt-2 w-full px-2.5 py-1.5 bg-[#8B1E24] hover:bg-[#a6262d] border border-amber-300/80 text-amber-100 text-xs font-code flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Visualizar Desenho
                    </button>
                  )}
                </div>
              )}
            </div>

            {gameState === 'PLAYING' && (
              <div className="min-w-0 bg-[#090d16]/90 border border-slate-700/90 px-2.5 py-1 text-[10px] sm:text-xs text-slate-300 text-right leading-snug">
                {isHidingUI ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    Escondida atrás do móvel
                  </span>
                ) : isClimbingUI ? (
                  <span className="text-amber-300 font-semibold">
                    Escalando (▲ / ▼ · Espaço: Pular)
                  </span>
                ) : canHideUI ? (
                  <span className="text-amber-200 font-semibold">
                    Segure [S] para esconder-se
                  </span>
                ) : canClimbUI ? (
                  <span className="text-amber-200 font-semibold">
                    [▲ / ▼] Escalar · [Espaço] Pular
                  </span>
                ) : isSneakingUI ? (
                  <span className="text-amber-300">Agachada e silenciosa (S)</span>
                ) : isRunningUI ? (
                  <span className="text-red-300 font-semibold">
                    Correndo (Shift) — muito barulho!
                  </span>
                ) : (
                  <span>[Shift] Correr · [S] Abaixar · [Espaço] Pular</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Interactive Prompt Banner above bottom edge (supports dual choices on desk) */}
        {gameState === 'PLAYING' && nearbyPrompts.length > 0 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-2 max-w-[92%]">
            {nearbyPrompts.slice(0, 2).map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => triggerInteraction(opt.id)}
                className="px-3.5 py-1.5 bg-[#090d16]/95 border border-amber-400/90 text-amber-200 text-xs sm:text-sm tracking-wide cursor-pointer hover:bg-[#1e293b] transition-colors whitespace-nowrap"
              >
                {idx === 0 ? '[W / E]' : '[F]'} {opt.prompt}
              </button>
            ))}
          </div>
        )}

        {/* Retro Gothic Dialogue Box (Bottom Overlay) */}
        {(gameState === 'DIALOGUE' || gameState === 'CAUGHT') && currentDialogue && (
          <div
            onClick={advanceDialogue}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') advanceDialogue();
            }}
            className="absolute bottom-3 left-3 right-3 retro-dialogue-box p-3 sm:p-4 flex items-start gap-4 cursor-pointer z-20"
          >
            <PortraitCanvas
              mode={graphicsMode}
              mood={currentDialogue.mood}
              talismanActive={talismanActive}
              size={96}
              className="w-20 h-20 sm:w-24 sm:h-24"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[80px] sm:min-h-[96px]">
              <div>
                <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#FACC15]">
                  {currentDialogue.speaker}
                </p>
                <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[#f1ece6]">
                  {visibleDialogueText}
                </p>
              </div>
              <div className="flex justify-end mt-2">
                <span className="text-[11px] font-code text-slate-400">
                  {typedChars < currentDialogue.text.length
                    ? 'Clique ou [E / Espaço] para completar'
                    : 'Clique ou [E / Espaço] para continuar ▸'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TITLE MENU OVERLAY */}
        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 bg-[#05070a]/95 flex flex-col items-center justify-center p-4 sm:p-8 z-30">
            <div className="w-full max-w-2xl border border-slate-800 bg-[#090d16] p-5 sm:p-7 flex flex-col sm:flex-row gap-6 items-center">
              <div className="flex flex-col items-center gap-2 shrink-0">
                <HeroShowcaseCanvas
                  mode={graphicsMode}
                  talismanActive={false}
                  className="w-[168px] h-[222px] sm:w-[196px] sm:h-[259px]"
                />
                <span className="text-xs font-code text-slate-400">
                  {graphicsMode === 'high' ? 'Arte HD Pixel Art' : 'Arte 8-bit Procedural'}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-4 text-center sm:text-left">
                <div>
                  <p className="text-xs font-code text-amber-400 tracking-wider">
                    Episódio 1 · Exploração Lateral & Furtividade Gótica
                  </p>
                  <h2 className="font-gothic text-3xl sm:text-4xl font-bold text-[#f1ece6] mt-1">
                    Ecos do Outro Lado
                  </h2>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    O talismã esfriou e Ele partiu sem se despedir. Atravesse os corredores na
                    calada da noite, esconda-se nas sombras e fuja antes do amanhecer.
                  </p>
                </div>

                {/* Graphics Mode Selector */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-code text-slate-400">Qualidade Gráfica</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        engineRef.current.graphicsMode = 'high';
                        setGraphicsMode('high');
                      }}
                      className={`px-3 py-2 text-xs font-code border transition-colors cursor-pointer ${
                        graphicsMode === 'high'
                          ? 'bg-[#8B1E24] border-[#f1ece6] text-white'
                          : 'bg-[#0f172a] border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Modo Alto (HD Pixel Art)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        engineRef.current.graphicsMode = 'low';
                        setGraphicsMode('low');
                      }}
                      className={`px-3 py-2 text-xs font-code border transition-colors cursor-pointer ${
                        graphicsMode === 'low'
                          ? 'bg-[#8B1E24] border-[#f1ece6] text-white'
                          : 'bg-[#0f172a] border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Modo Baixo (8-bit Retrô)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={startNewGame}
                    className="px-6 py-2.5 bg-[#8B1E24] hover:bg-[#a6262d] border border-[#f1ece6] text-white font-semibold text-sm tracking-wide flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Iniciar Episódio 1
                  </button>
                  <span className="text-xs font-code text-slate-400">
                    A/D · Shift: Correr · S: Furtiva · Espaço: Pular · ▲/▼: Escalar
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EPISODE 1 CONCLUSION OVERLAY */}
        {gameState === 'ENDING' && endingCardVisible && (
          <div className="absolute inset-0 bg-[#05070a]/92 flex flex-col items-center justify-center p-8 text-center z-30">
            <PortraitCanvas
              mode={graphicsMode}
              mood="hopeful"
              talismanActive={true}
              size={112}
              className="w-28 h-28 border-2 border-[#EAB308] mb-5"
            />
            <p className="text-xs font-code text-[#FACC15] tracking-widest mb-2">
              Episódio 1 Concluído
            </p>
            <h2 className="font-gothic text-3xl sm:text-4xl font-bold text-[#f1ece6]">
              Continua no Episódio 2...
            </h2>
            <p className="max-w-md text-sm text-slate-300 mt-3 leading-relaxed">
              Na estrada escura cercada por árvores sob a chuva, o talismã em seu pescoço pulsou
              com uma luz dourada pela primeira vez.
            </p>
            <button
              type="button"
              onClick={startNewGame}
              className="mt-6 px-6 py-2.5 bg-[#8B1E24] hover:bg-[#a6262d] border border-[#f1ece6] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Jogar Novamente
            </button>
          </div>
        )}

        {/* DRAWING ILLUSTRATION MODAL (FROM INVENTORY) */}
        {viewingDrawing && (
          <div
            onClick={closeDrawingViewer}
            role="dialog"
            aria-modal="true"
            aria-label="Desenho da Protagonista com seu Amigo"
            className="absolute inset-0 bg-[#05070a]/90 flex items-center justify-center p-3 sm:p-5 z-40 cursor-pointer"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[520px] max-h-full overflow-y-auto bg-[#090d16] border-2 border-amber-300/70 p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.95)] cursor-default"
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-amber-300">
                    Desenho Rasgado
                  </p>
                  <p className="text-[11px] font-code text-slate-400">
                    Feito a giz de cera — Eu e meu amigo sob as estrelas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeDrawingViewer}
                  aria-label="Fechar visualização"
                  className="px-2.5 py-1 bg-[#0f172a] hover:bg-[#1e293b] border border-slate-600 text-xs font-code text-slate-200 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  Fechar
                </button>
              </div>
              <div className="border border-slate-700 bg-[#05070a] overflow-hidden">
                <img
                  src="/assets/aistudio/image_77786b61.png"
                  alt="Desenho a giz de cera da protagonista segurando a mão de seu amigo sombrio cheio de constelações"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[310px] object-contain block mx-auto"
                />
              </div>
              <p className="mt-2 text-[11px] font-code text-slate-400 text-center">
                Pressione [Esc] ou clique fora para guardar no inventário
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Compact Side-Scroller Controls Bar & Touch Controls */}
      <footer className="w-full max-w-[min(800px,calc((100vh-132px)*4/3))] mt-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-code">
          <span>A / D ou ◀ / ▶: Andar</span>
          <span>Shift: Correr</span>
          <span>S: Abaixar / Esconder</span>
          <span>Espaço: Pular</span>
          <span>▲ / ▼: Escalar</span>
          <span>W / E: Interagir</span>
          <span>Q: Talismã</span>
        </div>

        {/* Touch / Mobile Side-Scroller Controls */}
        {gameState === 'PLAYING' && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:hidden">
            <button
              type="button"
              onPointerDown={() => holdKey('a', true)}
              onPointerUp={() => holdKey('a', false)}
              onPointerLeave={() => holdKey('a', false)}
              className="w-10 h-10 bg-[#0f172a] border border-slate-700 text-white"
              aria-label="Andar para a esquerda"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey('d', true)}
              onPointerUp={() => holdKey('d', false)}
              onPointerLeave={() => holdKey('d', false)}
              className="w-10 h-10 bg-[#0f172a] border border-slate-700 text-white"
              aria-label="Andar para a direita"
            >
              ▶
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey('shift', true)}
              onPointerUp={() => holdKey('shift', false)}
              onPointerLeave={() => holdKey('shift', false)}
              className="px-2.5 h-10 bg-[#0f172a] border border-slate-600 text-slate-200 text-xs font-code"
            >
              Correr
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey('arrowup', true)}
              onPointerUp={() => holdKey('arrowup', false)}
              onPointerLeave={() => holdKey('arrowup', false)}
              className="w-10 h-10 bg-[#0f172a] border border-slate-700 text-amber-200"
              aria-label="Escalar para cima"
            >
              ▲
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey('arrowdown', true)}
              onPointerUp={() => holdKey('arrowdown', false)}
              onPointerLeave={() => holdKey('arrowdown', false)}
              className="w-10 h-10 bg-[#0f172a] border border-slate-700 text-amber-200"
              aria-label="Descer escada"
            >
              ▼
            </button>
            <button
              type="button"
              onClick={triggerJump}
              className="px-2.5 h-10 bg-[#0f172a] border border-amber-400/70 text-amber-200 text-xs font-code"
            >
              Pular
            </button>
            <button
              type="button"
              onClick={toggleTouchStealth}
              className={`px-2.5 h-10 border text-xs font-code ${
                touchStealthLocked
                  ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                  : 'bg-[#0f172a] border-slate-700 text-slate-200'
              }`}
            >
              Furtiva
            </button>
            <button
              type="button"
              onClick={() => triggerInteraction()}
              className="px-2.5 h-10 bg-[#8B1E24] border border-slate-600 text-white font-code"
            >
              W/E
            </button>
            <button
              type="button"
              onClick={triggerTalisman}
              className="px-2.5 h-10 bg-[#0f172a] border border-slate-700 text-amber-300 font-code"
            >
              Q
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
