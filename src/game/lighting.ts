import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y } from './rooms';
import { CaretakerSideEntity, LightSource } from './types';

/**
 * Offscreen canvas para renderizar a camada de escuridão noturna (Fog of War Gótico)
 * em perspectiva lateral 2D com scrolling horizontal, feixes diagonais de luar e
 * cone horizontal da lanterna da Cuidadora.
 */
export class GothicLightingSystem {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = CANVAS_WIDTH;
    this.lightCanvas.height = CANVAS_HEIGHT;
    this.lightCtx = this.lightCanvas.getContext('2d')!;
  }

  public render(
    mainCtx: CanvasRenderingContext2D,
    options: {
      cameraX: number;
      ambientDarkness: number;
      playerX: number;
      playerY: number;
      isHiding: boolean;
      talismanPulseProgress: number;
      lights: LightSource[];
      caretaker: CaretakerSideEntity | null;
      timeMs: number;
    }
  ): void {
    const lctx = this.lightCtx;
    const {
      cameraX,
      ambientDarkness,
      playerX,
      playerY,
      isHiding,
      talismanPulseProgress,
      lights,
      caretaker,
      timeMs,
    } = options;

    const pScreenX = playerX - cameraX;
    const pScreenY = playerY;

    lctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = `rgba(5, 8, 18, ${ambientDarkness})`;
    lctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Recortes de luz na máscara offscreen
    lctx.globalCompositeOperation = 'destination-out';

    // 1. Halo suave ao redor da protagonista (brilho dos olhos e presença)
    const haloRadius = isHiding ? 64 : 118;
    const pGrad = lctx.createRadialGradient(pScreenX, pScreenY, 8, pScreenX, pScreenY, haloRadius);
    pGrad.addColorStop(0, isHiding ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.92)');
    pGrad.addColorStop(0.55, 'rgba(0,0,0,0.42)');
    pGrad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = pGrad;
    lctx.beginPath();
    lctx.arc(pScreenX, pScreenY, haloRadius, 0, Math.PI * 2);
    lctx.fill();

    // 2. Fontes de luz do cenário (janelas altas, velas, abajur)
    for (const light of lights) {
      const sx = light.x - cameraX;
      if (sx + light.radius < -120 || sx - light.radius > CANVAS_WIDTH + 120) continue;

      const flickerScale = light.flicker ? 1 + Math.sin(timeMs * 0.014 + light.x) * 0.06 : 1;
      const r = light.radius * flickerScale;
      const grad = lctx.createRadialGradient(sx, light.y, 4, sx, light.y, r);
      grad.addColorStop(0, 'rgba(0,0,0,0.88)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0.42)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(sx, light.y, r, 0, Math.PI * 2);
      lctx.fill();

      // Feixe diagonal de luar suave até o chão
      if (light.moonbeam) {
        const beamGrad = lctx.createLinearGradient(sx, light.y - 30, sx + 100, GROUND_Y + 35);
        beamGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
        beamGrad.addColorStop(1, 'rgba(0,0,0,0.06)');
        lctx.fillStyle = beamGrad;
        lctx.beginPath();
        lctx.moveTo(sx - 38, light.y - 20);
        lctx.lineTo(sx + 38, light.y - 20);
        lctx.lineTo(sx + 135, GROUND_Y + 38);
        lctx.lineTo(sx - 8, GROUND_Y + 38);
        lctx.closePath();
        lctx.fill();
      }
    }

    // 3. Cone horizontal da lanterna da Cuidadora
    if (caretaker) {
      const dirSign = caretaker.facing === 'right' ? 1 : -1;
      const lx = caretaker.x - cameraX + dirSign * 22;
      const ly = caretaker.y - 72;
      const coneLen = 275;
      const cGrad = lctx.createRadialGradient(lx, ly, 8, lx + dirSign * coneLen * 0.5, ly, coneLen);
      cGrad.addColorStop(0, 'rgba(0,0,0,0.96)');
      cGrad.addColorStop(0.75, 'rgba(0,0,0,0.72)');
      cGrad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = cGrad;
      lctx.beginPath();
      lctx.moveTo(lx, ly);
      lctx.lineTo(lx + dirSign * coneLen, ly - 110);
      lctx.lineTo(lx + dirSign * coneLen, GROUND_Y + 26);
      lctx.closePath();
      lctx.fill();
    }

    // 4. Pulso dourado do Talismã no clímax final
    if (talismanPulseProgress > 0) {
      const pulseR = 45 + talismanPulseProgress * 350;
      const tGrad = lctx.createRadialGradient(pScreenX, pScreenY, 10, pScreenX, pScreenY, pulseR);
      tGrad.addColorStop(0, 'rgba(0,0,0,1)');
      tGrad.addColorStop(0.7, 'rgba(0,0,0,0.6)');
      tGrad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = tGrad;
      lctx.beginPath();
      lctx.arc(pScreenX, pScreenY, pulseR, 0, Math.PI * 2);
      lctx.fill();
    }

    // Aplica camada escura recortada ao canvas principal
    mainCtx.drawImage(this.lightCanvas, 0, 0);

    // 5. Tinturas atmosféricas aditivas (feixes diagonais de luar + cone amarelo da lanterna)
    mainCtx.save();
    for (const light of lights) {
      const sx = light.x - cameraX;
      if (sx + light.radius < -120 || sx - light.radius > CANVAS_WIDTH + 120) continue;

      const g = mainCtx.createRadialGradient(sx, light.y, 4, sx, light.y, light.radius);
      g.addColorStop(0, light.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mainCtx.fillStyle = g;
      mainCtx.beginPath();
      mainCtx.arc(sx, light.y, light.radius, 0, Math.PI * 2);
      mainCtx.fill();

      if (light.moonbeam) {
        const shaft = mainCtx.createLinearGradient(sx, light.y - 20, sx + 75, GROUND_Y + 35);
        shaft.addColorStop(0, 'rgba(148, 197, 255, 0.11)');
        shaft.addColorStop(1, 'rgba(148, 197, 255, 0.01)');
        mainCtx.fillStyle = shaft;
        mainCtx.beginPath();
        mainCtx.moveTo(sx - 38, light.y - 20);
        mainCtx.lineTo(sx + 38, light.y - 20);
        mainCtx.lineTo(sx + 135, GROUND_Y + 38);
        mainCtx.lineTo(sx - 8, GROUND_Y + 38);
        mainCtx.closePath();
        mainCtx.fill();
      }
    }

    if (caretaker) {
      const dirSign = caretaker.facing === 'right' ? 1 : -1;
      const lx = caretaker.x - cameraX + dirSign * 22;
      const ly = caretaker.y - 72;
      const coneLen = 275;
      const lanternGrad = mainCtx.createLinearGradient(lx, ly, lx + dirSign * coneLen, ly);
      lanternGrad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      lanternGrad.addColorStop(0.65, 'rgba(254, 240, 138, 0.18)');
      lanternGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      mainCtx.fillStyle = lanternGrad;
      mainCtx.beginPath();
      mainCtx.moveTo(lx, ly);
      mainCtx.lineTo(lx + dirSign * coneLen, ly - 110);
      mainCtx.lineTo(lx + dirSign * coneLen, GROUND_Y + 26);
      mainCtx.closePath();
      mainCtx.fill();
    }

    if (talismanPulseProgress > 0) {
      const alpha = Math.max(0, 1 - talismanPulseProgress);
      const ringR = 24 + talismanPulseProgress * 280;
      mainCtx.strokeStyle = `rgba(250, 204, 21, ${alpha * 0.92})`;
      mainCtx.lineWidth = 4;
      mainCtx.beginPath();
      mainCtx.arc(pScreenX, pScreenY, ringR, 0, Math.PI * 2);
      mainCtx.stroke();
    }
    mainCtx.restore();
  }
}
