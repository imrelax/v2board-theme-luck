<!--
	Installed from https://vue-bits.dev/ui/
-->

<template>
  <canvas ref="canvasRef" class="w-full h-full block relative"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch, useTemplateRef } from 'vue';

interface LightningProps {
  hue?: number;
  xOffset?: number;
  speed?: number;
  intensity?: number;
  size?: number;
  resolutionScale?: number;
  maxFps?: number;
}

const props = withDefaults(defineProps<LightningProps>(), {
  hue: 230,
  xOffset: 0,
  speed: 1,
  intensity: 1,
  size: 1,
  resolutionScale: 0.6,
  maxFps: 60
});

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef');

const vertexShaderSource = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const fragmentShaderSource = `
precision mediump float;
uniform vec2 iResolution;
uniform float uTimeScaled;
uniform float uXOffset;
uniform float uSize;
uniform vec3 uBaseColor;
uniform float uBoltBrightness;

#define OCTAVE_COUNT 6

// 预计算 rotate2d(0.45) * 2.0，避免在 6 层噪声循环中重复计算 cos/sin
const mat2 FBM_ROT = mat2(1.800894, -0.869931, 0.869931, 1.800894);

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);
    float a = hash12(ip);
    float b = hash12(ip + vec2(1.0, 0.0));
    float c = hash12(ip + vec2(0.0, 1.0));
    float d = hash12(ip + vec2(1.0, 1.0));

    vec2 t = fp * fp * (3.0 - 2.0 * fp);
    return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < OCTAVE_COUNT; ++i) {
        value += amplitude * noise(p);
        p = FBM_ROT * p;
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    uv = 2.0 * uv - 1.0;
    uv.x *= iResolution.x / iResolution.y;
    uv.x += uXOffset;

    uv += 2.0 * fbm(uv * uSize + 0.8 * uTimeScaled) - 1.0;

    float dist = max(abs(uv.x), 0.002);
    vec3 col = uBaseColor * (uBoltBrightness / dist);
    gl_FragColor = vec4(col, 1.0);
}
`;

const fractJs = (n: number) => n - Math.floor(n);

const hash11Js = (p: number) => {
  let x = fractJs(p * 0.1031);
  x *= x + 33.33;
  x *= x + x;
  return fractJs(x);
};

const hsv2rgbJs = (hDeg: number, s: number, v: number): [number, number, number] => {
  const h = ((hDeg % 360) + 360) % 360 / 360;
  const calc = (offset: number) => {
    const k = (h * 6 + offset) % 6;
    const c = Math.max(0, Math.min(1, Math.abs(k - 3) - 1));
    return v * (1 - s + s * c);
  };
  return [calc(0), calc(4), calc(2)];
};

let teardownLightning: (() => void) | null = null;
let updateStaticUniforms: (() => void) | null = null;

const initWebGL = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power'
  });
  if (!gl) {
    console.error('WebGL not supported');
    return;
  }

  const compileShader = (source: string, type: number): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertexShader = compileShader(vertexShaderSource, gl.VERTEX_SHADER);
  const fragmentShader = compileShader(fragmentShaderSource, gl.FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) return;

  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program linking error:', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);

  const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  // 初始化时一次性缓存全部 uniform 位置，避免每帧字符串查询
  const iResolutionLoc = gl.getUniformLocation(program, 'iResolution');
  const uTimeScaledLoc = gl.getUniformLocation(program, 'uTimeScaled');
  const uXOffsetLoc = gl.getUniformLocation(program, 'uXOffset');
  const uSizeLoc = gl.getUniformLocation(program, 'uSize');
  const uBaseColorLoc = gl.getUniformLocation(program, 'uBaseColor');
  const uBoltBrightnessLoc = gl.getUniformLocation(program, 'uBoltBrightness');

  const syncStaticUniforms = () => {
    const [r, g, b] = hsv2rgbJs(props.hue, 0.7, 0.8);
    gl.uniform3f(uBaseColorLoc, r, g, b);
    gl.uniform1f(uXOffsetLoc, props.xOffset);
    gl.uniform1f(uSizeLoc, props.size);
  };
  updateStaticUniforms = syncStaticUniforms;
  syncStaticUniforms();

  let resizeTimer: number | null = null;
  const resizeCanvas = () => {
    const parent = canvas.parentElement;
    const cssWidth = Math.max(parent?.clientWidth || window.innerWidth, 300);
    const cssHeight = Math.max(parent?.clientHeight || window.innerHeight, 300);
    const scale = Math.max(0.3, Math.min(1, props.resolutionScale));

    canvas.width = Math.max(160, Math.round(cssWidth * scale));
    canvas.height = Math.max(160, Math.round(cssHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(iResolutionLoc, canvas.width, canvas.height);
  };

  const handleResize = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeCanvas, 120);
  };

  resizeCanvas();
  window.addEventListener('resize', handleResize);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const frameInterval = 1000 / Math.max(15, Math.min(60, props.maxFps));

  const startTime = performance.now();
  let animationId = 0;
  let lastRenderTime = 0;
  let isPaused = false;

  const renderFrame = (now: number) => {
    const timeScaled = ((now - startTime) / 1000) * props.speed;
    const boltBrightness = (0.07 * hash11Js(timeScaled)) * props.intensity;
    gl.uniform1f(uTimeScaledLoc, timeScaled);
    gl.uniform1f(uBoltBrightnessLoc, boltBrightness);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const render = (now: number) => {
    if (isPaused) return;
    animationId = requestAnimationFrame(render);
    if (lastRenderTime && now - lastRenderTime < frameInterval - 1.5) {
      return;
    }
    lastRenderTime = now;
    renderFrame(now);
  };

  if (prefersReducedMotion) {
    renderFrame(startTime + 1200);
  } else {
    animationId = requestAnimationFrame(render);
  }

  const handleVisibilityChange = () => {
    if (prefersReducedMotion) return;
    if (document.hidden) {
      isPaused = true;
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      }
    } else if (isPaused) {
      isPaused = false;
      lastRenderTime = 0;
      animationId = requestAnimationFrame(render);
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  teardownLightning = () => {
    isPaused = true;
    if (animationId) cancelAnimationFrame(animationId);
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    gl.deleteBuffer(vertexBuffer);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    updateStaticUniforms = null;
  };
};

onMounted(() => {
  initWebGL();
});

onUnmounted(() => {
  teardownLightning?.();
  teardownLightning = null;
});

watch(
  () => [props.hue, props.xOffset, props.size],
  () => {
    updateStaticUniforms?.();
  }
);
</script>

<style scoped>
canvas {
  width: 100% !important;
  height: 100% !important;
  min-height: 100% !important;
  display: block !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  z-index: 1 !important;
}
</style>
