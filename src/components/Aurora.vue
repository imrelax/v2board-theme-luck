<!--
	Installed from https://vue-bits.dev/ui/
-->

<template>
  <div ref="containerRef" :class="className" :style="style" class="relative"></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch, type CSSProperties, useTemplateRef } from 'vue';
import { Renderer, Program, Mesh, Color, Triangle } from 'ogl';

interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  time?: number;
  speed?: number;
  intensity?: number;
  className?: string;
  style?: CSSProperties;
  resolutionScale?: number;
  maxFps?: number;
}

const props = withDefaults(defineProps<AuroraProps>(), {
  colorStops: () => ['#7cff67', '#171D22', '#7cff67'],
  amplitude: 1.0,
  blend: 0.5,
  speed: 1.0,
  intensity: 1.0,
  className: '',
  style: () => ({}),
  resolutionScale: 0.45,
  maxFps: 60
});

const containerRef = useTemplateRef<HTMLDivElement>('containerRef');

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision mediump float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;
uniform float uIntensity;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v){
  const vec4 C = vec4(
      0.211324865405187, 0.366025403784439,
      -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
      0.5 - vec3(
          dot(x0, x0),
          dot(x12.xy, x12.xy),
          dot(x12.zw, x12.zw)
      ),
      0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  vec3 rampColor = uv.x < 0.5
    ? mix(uColorStops[0], uColorStops[1], uv.x * 2.0)
    : mix(uColorStops[1], uColorStops[2], (uv.x - 0.5) * 2.0);

  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 2.0 - height + 0.2);
  float intensity = 0.6 * height;

  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);
  float finalAlpha = auroraAlpha * smoothstep(0.0, 0.5, intensity) * uIntensity;

  fragColor = vec4(rampColor * finalAlpha, finalAlpha);
}
`;

let renderer: Renderer | null = null;
let programRef: Program | null = null;
let teardownAurora: (() => void) | null = null;

const parseColorStops = (stops?: string[]) => {
  const list = stops && stops.length >= 3 ? stops : ['#27FF64', '#7cff67', '#27FF64'];
  return list.slice(0, 3).map(hex => {
    const c = new Color(hex);
    return [c.r, c.g, c.b];
  });
};

const initAurora = () => {
  const container = containerRef.value;
  if (!container) return;

  renderer = new Renderer({
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    dpr: 1,
    powerPreference: 'low-power'
  });

  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.canvas.style.backgroundColor = 'transparent';

  let program: Program | undefined;
  let resizeTimer: number | null = null;

  const resize = () => {
    if (!container || !renderer) return;

    const parentWidth = container.parentElement?.offsetWidth || container.offsetWidth || window.innerWidth;
    const parentHeight = container.parentElement?.offsetHeight || container.offsetHeight || window.innerHeight;
    const scale = Math.max(0.25, Math.min(1, props.resolutionScale));

    const width = Math.max(Math.round(parentWidth * scale), 160);
    const height = Math.max(Math.round(parentHeight * scale), 160);

    renderer.setSize(width, height);
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    if (program) {
      program.uniforms.uResolution.value = [width, height];
    }
  };

  const handleResize = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };

  window.addEventListener('resize', handleResize);

  const geometry = new Triangle(gl);
  if (geometry.attributes.uv) {
    delete geometry.attributes.uv;
  }

  const initScale = Math.max(0.25, Math.min(1, props.resolutionScale));
  const initWidth = Math.max(
    Math.round((container.parentElement?.offsetWidth || container.offsetWidth || window.innerWidth) * initScale),
    160
  );
  const initHeight = Math.max(
    Math.round((container.parentElement?.offsetHeight || container.offsetHeight || window.innerHeight) * initScale),
    160
  );

  program = new Program(gl, {
    vertex: VERT,
    fragment: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uAmplitude: { value: props.amplitude },
      uColorStops: { value: parseColorStops(props.colorStops) },
      uResolution: { value: [initWidth, initHeight] },
      uBlend: { value: props.blend },
      uIntensity: { value: props.intensity }
    }
  });
  programRef = program;

  const mesh = new Mesh(gl, { geometry, program });
  container.appendChild(gl.canvas);

  gl.canvas.style.width = '100%';
  gl.canvas.style.height = '100%';
  gl.canvas.style.display = 'block';
  gl.canvas.style.position = 'absolute';
  gl.canvas.style.top = '0';
  gl.canvas.style.left = '0';

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const frameInterval = 1000 / Math.max(15, Math.min(60, props.maxFps));

  let animateId = 0;
  let lastRenderTime = 0;
  let isPaused = false;

  const renderFrame = (t: number) => {
    if (!program || !renderer) return;
    const time = props.time ?? t * 0.01;
    const speed = props.speed ?? 1.0;
    program.uniforms.uTime.value = time * speed * 0.1;
    renderer.render({ scene: mesh });
  };

  const update = (t: number) => {
    if (isPaused) return;
    animateId = requestAnimationFrame(update);
    if (lastRenderTime && t - lastRenderTime < frameInterval - 1.5) {
      return;
    }
    lastRenderTime = t;
    renderFrame(t);
  };

  resize();

  if (prefersReducedMotion) {
    renderFrame(0);
  } else {
    animateId = requestAnimationFrame(update);
  }

  const handleVisibilityChange = () => {
    if (prefersReducedMotion) return;
    if (document.hidden) {
      isPaused = true;
      if (animateId) {
        cancelAnimationFrame(animateId);
        animateId = 0;
      }
    } else if (isPaused) {
      isPaused = false;
      lastRenderTime = 0;
      animateId = requestAnimationFrame(update);
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  teardownAurora = () => {
    isPaused = true;
    if (animateId) cancelAnimationFrame(animateId);
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (container && gl.canvas.parentNode === container) {
      container.removeChild(gl.canvas);
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    programRef = null;
    renderer = null;
  };
};

const cleanup = () => {
  teardownAurora?.();
  teardownAurora = null;
};

onMounted(() => {
  initAurora();
});

onUnmounted(() => {
  cleanup();
});

watch(
  () => [props.amplitude, props.blend, props.intensity],
  ([amplitude, blend, intensity]) => {
    if (!programRef) return;
    programRef.uniforms.uAmplitude.value = amplitude ?? 1.0;
    programRef.uniforms.uBlend.value = blend ?? 0.5;
    programRef.uniforms.uIntensity.value = intensity ?? 1.0;
  }
);

watch(
  () => props.colorStops,
  (stops) => {
    if (!programRef) return;
    programRef.uniforms.uColorStops.value = parseColorStops(stops);
  },
  { deep: true }
);
</script>

<style scoped>
div {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
}

:deep(canvas) {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
</style>
