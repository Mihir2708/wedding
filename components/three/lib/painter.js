/**
 * EnamelPainter draws one design onto three canvases at once, so colour, metal
 * and relief always line up: painted gold lines really shine and stand proud,
 * the way wires do in meenakari enamel.
 */
import {
  CanvasTexture,
  LinearSRGBColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

export const inks = {
  gold: { color: "#e2b45c", metal: 1, rough: 0.27, height: 0.95 },
  enamel: (color, height = 0.45) => ({ color, metal: 0, rough: 0.16, height }),
  matte: (color, height = 0.45) => ({ color, metal: 0, rough: 0.72, height }),
};

const grey = (value) => {
  const level = Math.round(value * 255);
  return `rgb(${level},${level},${level})`;
};
/* three reads roughness from green and metalness from blue. */
const surface = ({ rough, metal }) =>
  `rgb(255,${Math.round(rough * 255)},${Math.round(metal * 255)})`;

function createLayer(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d");
}

export class EnamelPainter {
  constructor(width, height, base) {
    this.width = width;
    this.height = height;
    this.color = createLayer(width, height);
    this.surface = createLayer(width, height);
    this.relief = createLayer(width, height);
    this.layers = [this.color, this.surface, this.relief];
    const everything = new Path2D();
    everything.rect(0, 0, width, height);
    this.fill(everything, base);
  }

  #each(ink, draw) {
    const styles = [ink.fill ?? ink.color, surface(ink), grey(ink.height)];
    this.layers.forEach((layer, i) => draw(layer, styles[i]));
  }

  fill(path, ink) {
    this.#each(ink, (layer, style) => {
      layer.fillStyle = style;
      layer.fill(path);
    });
    return this;
  }

  stroke(path, width, ink, dash = []) {
    this.#each(ink, (layer, style) => {
      layer.strokeStyle = style;
      layer.lineWidth = width;
      layer.lineCap = "round";
      layer.lineJoin = "round";
      layer.setLineDash(dash);
      layer.stroke(path);
    });
    return this;
  }

  dot(x, y, radius, ink) {
    const path = new Path2D();
    path.arc(x, y, radius, 0, Math.PI * 2);
    return this.fill(path, ink);
  }

  /** Runs `draw` in a moved, rotated and scaled coordinate system. */
  at(x, y, draw, { rotate = 0, scale = 1, flip = false } = {}) {
    this.layers.forEach((layer) => {
      layer.save();
      layer.translate(x, y);
      layer.rotate(rotate);
      layer.scale(flip ? -scale : scale, scale);
    });
    draw(this);
    this.layers.forEach((layer) => layer.restore());
    return this;
  }

  clip(path, draw) {
    this.layers.forEach((layer) => {
      layer.save();
      layer.clip(path);
    });
    draw(this);
    this.layers.forEach((layer) => layer.restore());
    return this;
  }

  /** Vertical colour blend for `ink.fill`. */
  gradient(y0, y1, stops) {
    const gradient = this.color.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    return gradient;
  }

  /** Gujarati lettering, centred on (x, y). The font must already be loaded. */
  text(value, x, y, size, ink) {
    this.#each(ink, (layer, style) => {
      layer.fillStyle = style;
      layer.font = `600 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-noto-serif-gujarati")}, serif`;
      layer.textAlign = "center";
      layer.textBaseline = "middle";
      layer.fillText(value, x, y);
    });
    return this;
  }

  /* Rounds the relief, so wires catch light like drawn metal, not cut steps. */
  #soften() {
    const { canvas } = this.relief;
    const copy = createLayer(this.width, this.height);
    copy.filter = `blur(${(this.width / 512) * 1.6}px)`;
    copy.drawImage(canvas, 0, 0);
    this.relief.save();
    this.relief.resetTransform();
    this.relief.drawImage(copy.canvas, 0, 0);
    this.relief.restore();
  }

  textures({ repeat = false, anisotropy = 8 } = {}) {
    if (!repeat) this.#soften();
    const [map, surfaceMap, bumpMap] = this.layers.map((layer, i) => {
      const texture = new CanvasTexture(layer.canvas);
      texture.colorSpace = i === 0 ? SRGBColorSpace : LinearSRGBColorSpace;
      texture.anisotropy = anisotropy;
      if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
      return texture;
    });
    return { map, roughnessMap: surfaceMap, metalnessMap: surfaceMap, bumpMap };
  }
}
