<!--
	Installed from https://vue-bits.dev/ui/
-->

<template>
  <div ref="containerRef" :class="['w-full h-full relative pointer-events-none z-[3] overflow-hidden', className]" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, useTemplateRef, computed, nextTick } from 'vue';
import { Renderer, Program, Triangle, Mesh } from 'ogl';

export type RaysOrigin =
  | 'top-center'
  | 'top-left'
  | 'top-right'
  | 'right'
  | 'left'
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left';

interface LightRaysProps {
  raysOrigin?: RaysOrigin;
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  pulsating?: boolean;
  fadeDistance?: number;
  saturation?: number;
  followMouse?: boolean;
  mouseInfluence?: number;
  noiseAmount?: number;
  distortion?: number;
  className?: string;
  resolutionScale?: number;
  maxFps?: number;
}

interface MousePosition {
  x: number;
  y: number;
}

interface AnchorAndDirection {
  anchor: [number, number];
  dir: [number, number];
}

interface WebGLUniforms {
  iTime: { value: number };
  iResolution: { value: [number, number] };
  rayPos: { value: [number, number] };
  rayDir: { value: [number, number] };
  raysColor: { value: [number, number, number] };
  raysSpeed: { value: number };
  lightSpread: { value: number };
  rayLength: { value: number };
  pulsating: { value: number };
  fadeDistance: { value: number };
  saturation: { value: number };
  noiseAmount: { value: number };
  distortion: { value: number };
}

const props = withDefaults(defineProps<LightRaysProps>(), {
  raysOrigin: 'top-center',
  raysColor: '#ffffff',
  raysSpeed: 1,
  lightSpread: 1,
  rayLength: 2,
  pulsating: false,
  fadeDistance: 1.0,
  saturation: 1.0,
  followMouse: true,
  mouseInfluence: 0.1,
  noiseAmount: 0.0,
  distortion: 0.0,
  className: '',
  resolutionScale: 0.45,
  maxFps: 60
});

const containerRef = useTemplateRef<HTMLDivElement>('containerRef');

const uniformsRef = ref<WebGLUniforms | null>(null);
const rendererRef = ref<Renderer | null>(null);
const mouseRef = ref<MousePosition>({ x: 0.5, y: 0.5 });
const smoothMouseRef = ref<MousePosition>({ x: 0.5, y: 0.5 });
const baseRayDirRef = ref<[number, number]>([0, 1]);
const animationIdRef = ref<number | null>(null);
const meshRef = ref<Mesh | null>(null);
const cleanupFunctionRef = ref<(() => void) | null>(null);
const isVisible = ref<boolean>(false);
const observerRef = ref<IntersectionObserver | null>(null);
const resizeTimeoutRef = ref<number | null>(null);

const rgbColor = computed<[number, number, number]>(() => hexToRgb(props.raysColor));
const pulsatingValue = computed<number>(() => (props.pulsating ? 1.0 : 0.0));

const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [1, 1, 1];
};

const getAnchorAndDir = (origin: RaysOrigin, w: number, h: number): AnchorAndDirection => {
  const outside = 0.2;
  switch (origin) {
    case 'top-left':
      return { anchor: [0, -outside * h], dir: [0, 1] };
    case 'top-right':
      return { anchor: [w, -outside * h], dir: [0, 1] };
    case 'left':
      return { anchor: [-outside * w, 0.5 * h], dir: [1, 0] };
    case 'right':
      return { anchor: [(1 + outside) * w, 0.5 * h], dir: [-1, 0] };
    case 'bottom-left':
      return { anchor: [0, (1 + outside) * h], dir: [0, -1] };
    case 'bottom-center':
      return { anchor: [0.5 * w, (1 + outside) * h], dir: [0, -1] };
    case 'bottom-right':
      return { anchor: [w, (1 + outside) * h], dir: [0, -1] };
    default:
      return { anchor: [0.5 * w, -outside * h], dir: [0, 1] };
  }
};

const computeFinalRayDir = (
  baseDir: [number, number],
  anchor: [number, number],
  w: number,
  h: number,
  mx: number,
  my: number,
  influence: number
): [number, number] => {
  if (!props.followMouse || influence <= 0) return baseDir;
  const dx = mx * w - anchor[0];
  const dy = my * h - anchor[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-5) return baseDir;
  const mixX = baseDir[0] * (1 - influence) + (dx / len) * influence;
  const mixY = baseDir[1] * (1 - influence) + (dy / len) * influence;
  const mixLen = Math.hypot(mixX, mixY) || 1;
  return [mixX / mixLen, mixY / mixLen];
};

const debouncedUpdatePlacement = (() => {
  let timeoutId: number | null = null;

  return (updateFn: () => void): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = window.setTimeout(() => {
      updateFn();
      timeoutId = null;
    }, 120);
  };
})();

const vertexShader: string = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentShader: string = `precision highp float;

uniform float iTime;
uniform vec2  iResolution;

uniform vec2  rayPos;
uniform vec2  rayDir;
uniform vec3  raysColor;
uniform float raysSpeed;
uniform float lightSpread;
uniform float rayLength;
uniform float pulsating;
uniform float fadeDistance;
uniform float saturation;
uniform float noiseAmount;
uniform float distortion;

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);

  // 两条光束共用同一份距离、衰减与角度计算，减少一半几何与 pow 开销
  vec2 sourceToCoord = coord - rayPos;
  float dist = length(sourceToCoord);
  float maxDistance = iResolution.x * rayLength;
  float lengthFalloff = clamp((maxDistance - dist) / max(maxDistance, 1.0), 0.0, 1.0);

  if (lengthFalloff <= 0.0005) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 dirNorm = sourceToCoord / max(dist, 0.0001);
  float cosAngle = dot(dirNorm, rayDir);
  float distortedAngle = cosAngle;
  if (abs(distortion) > 0.0001) {
    distortedAngle += distortion * sin(iTime * 2.0 + dist * 0.01) * 0.2;
  }

  if (distortedAngle <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float spreadFactor = pow(distortedAngle, 1.0 / max(lightSpread, 0.001));
  float fadeMax = max(iResolution.x * fadeDistance, 1.0);
  float fadeFalloff = clamp((fadeMax - dist) / fadeMax, 0.5, 1.0);
  float commonFactor = lengthFalloff * fadeFalloff * spreadFactor;

  float s1 = 1.5 * raysSpeed;
  float s2 = 1.1 * raysSpeed;
  float pulse1 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * s1 * 3.0)) : 1.0;
  float pulse2 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * s2 * 3.0)) : 1.0;

  float base1 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 36.2214 + iTime * s1)) +
    (0.3 + 0.2 * cos(-distortedAngle * 21.11349 + iTime * s1)),
    0.0, 1.0
  );
  float base2 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 22.3991 + iTime * s2)) +
    (0.3 + 0.2 * cos(-distortedAngle * 18.0234 + iTime * s2)),
    0.0, 1.0
  );

  float totalRay = commonFactor * (base1 * pulse1 * 0.65 + base2 * pulse2 * 0.55);
  // 适度提亮体积光核心并避免在低透明度下灰暗发闷
  float glow = pow(clamp(totalRay, 0.0, 1.0), 0.85) * 1.35;
  vec3 rgb = vec3(glow);

  if (noiseAmount > 0.0001) {
    float n = noise(coord * 0.01 + iTime * 0.1);
    rgb *= (1.0 - noiseAmount + noiseAmount * n);
  }

  float brightness = 1.0 - (coord.y / iResolution.y);
  rgb.r *= 0.35 + brightness * 0.65;
  rgb.g *= 0.52 + brightness * 0.48;
  rgb.b *= 0.62 + brightness * 0.38;

  if (abs(saturation - 1.0) > 0.001) {
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = mix(vec3(gray), rgb, saturation);
  }

  rgb = clamp(rgb * raysColor, 0.0, 1.0);
  gl_FragColor = vec4(rgb, 1.0);
}`;

const initializeWebGL = async (): Promise<void> => {
  if (!containerRef.value) return;

  await nextTick();

  if (!containerRef.value) return;

  try {
    const renderer = new Renderer({
      dpr: 1,
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    rendererRef.value = renderer;

    const gl = renderer.gl;
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.display = 'block';

    while (containerRef.value.firstChild) {
      containerRef.value.removeChild(containerRef.value.firstChild);
    }
    containerRef.value.appendChild(gl.canvas);

    const uniforms: WebGLUniforms = {
      iTime: { value: 0 },
      iResolution: { value: [1, 1] },
      rayPos: { value: [0, 0] },
      rayDir: { value: [0, 1] },
      raysColor: { value: rgbColor.value },
      raysSpeed: { value: props.raysSpeed },
      lightSpread: { value: props.lightSpread },
      rayLength: { value: props.rayLength },
      pulsating: { value: pulsatingValue.value },
      fadeDistance: { value: props.fadeDistance },
      saturation: { value: props.saturation },
      noiseAmount: { value: props.noiseAmount },
      distortion: { value: props.distortion }
    };
    uniformsRef.value = uniforms;

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms
    });
    const mesh = new Mesh(gl, { geometry, program });
    meshRef.value = mesh;

    const updatePlacement = (): void => {
      if (!containerRef.value || !renderer) return;

      const scale = Math.max(0.25, Math.min(1, props.resolutionScale));
      const { clientWidth: wCSS, clientHeight: hCSS } = containerRef.value;
      const w = Math.max(160, Math.round(wCSS * scale));
      const h = Math.max(160, Math.round(hCSS * scale));
      renderer.setSize(w, h);
      gl.canvas.style.width = '100%';
      gl.canvas.style.height = '100%';

      uniforms.iResolution.value = [w, h];

      const { anchor, dir } = getAnchorAndDir(props.raysOrigin, w, h);
      baseRayDirRef.value = dir;
      uniforms.rayPos.value = anchor;
      uniforms.rayDir.value = computeFinalRayDir(
        dir,
        anchor,
        w,
        h,
        smoothMouseRef.value.x,
        smoothMouseRef.value.y,
        props.mouseInfluence
      );
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const frameInterval = 1000 / Math.max(15, Math.min(60, props.maxFps));

    let lastRenderTime = 0;
    let isPaused = false;

    const renderFrame = (t: number): void => {
      if (!rendererRef.value || !uniformsRef.value || !meshRef.value) return;

      uniforms.iTime.value = t * 0.001;

      if (props.followMouse && props.mouseInfluence > 0.0) {
        const smoothing = 0.92;
        smoothMouseRef.value.x = smoothMouseRef.value.x * smoothing + mouseRef.value.x * (1 - smoothing);
        smoothMouseRef.value.y = smoothMouseRef.value.y * smoothing + mouseRef.value.y * (1 - smoothing);

        const [w, h] = uniforms.iResolution.value;
        uniforms.rayDir.value = computeFinalRayDir(
          baseRayDirRef.value,
          uniforms.rayPos.value,
          w,
          h,
          smoothMouseRef.value.x,
          smoothMouseRef.value.y,
          props.mouseInfluence
        );
      }

      renderer.render({ scene: mesh });
    };

    const loop = (t: number): void => {
      if (!rendererRef.value || !uniformsRef.value || !meshRef.value || !isVisible.value || isPaused) {
        animationIdRef.value = null;
        return;
      }

      animationIdRef.value = requestAnimationFrame(loop);
      if (lastRenderTime && t - lastRenderTime < frameInterval - 1.5) {
        return;
      }
      lastRenderTime = t;

      try {
        renderFrame(t);
      } catch (error) {
        console.warn('WebGL rendering error:', error);
        if (animationIdRef.value) {
          cancelAnimationFrame(animationIdRef.value);
          animationIdRef.value = null;
        }
      }
    };

    const handleVisibilityChange = (): void => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        isPaused = true;
        if (animationIdRef.value) {
          cancelAnimationFrame(animationIdRef.value);
          animationIdRef.value = null;
        }
      } else if (isPaused && isVisible.value) {
        isPaused = false;
        lastRenderTime = 0;
        animationIdRef.value = requestAnimationFrame(loop);
      }
    };

    const handleResize = (): void => {
      debouncedUpdatePlacement(updatePlacement);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    updatePlacement();

    if (prefersReducedMotion) {
      renderFrame(1000);
    } else {
      animationIdRef.value = requestAnimationFrame(loop);
    }

    cleanupFunctionRef.value = (): void => {
      isPaused = true;
      if (animationIdRef.value) {
        cancelAnimationFrame(animationIdRef.value);
        animationIdRef.value = null;
      }

      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (resizeTimeoutRef.value) {
        clearTimeout(resizeTimeoutRef.value);
        resizeTimeoutRef.value = null;
      }

      if (renderer) {
        try {
          const canvas = renderer.gl.canvas;
          const loseContextExt = renderer.gl.getExtension('WEBGL_lose_context');
          if (loseContextExt) {
            loseContextExt.loseContext();
          }

          if (canvas && canvas.parentNode) {
            canvas.parentNode.removeChild(canvas);
          }
        } catch (error) {
          console.warn('Error during WebGL cleanup:', error);
        }
      }

      rendererRef.value = null;
      uniformsRef.value = null;
      meshRef.value = null;
    };
  } catch (error) {
    console.error('Failed to initialize WebGL:', error);
  }
};

let mouseThrottleId: number | null = null;
const handleMouseMove = (e: MouseEvent): void => {
  if (!containerRef.value || !rendererRef.value) return;

  if (mouseThrottleId) return;

  mouseThrottleId = requestAnimationFrame(() => {
    if (!containerRef.value) return;

    const rect = containerRef.value.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseRef.value = { x, y };
    mouseThrottleId = null;
  });
};

onMounted((): void => {
  if (!containerRef.value) return;

  observerRef.value = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]): void => {
      const entry = entries[0];
      isVisible.value = entry.isIntersecting;
    },
    {
      threshold: 0.1,
      rootMargin: '50px'
    }
  );

  observerRef.value.observe(containerRef.value);
});

watch(isVisible, (newVisible: boolean): void => {
  if (newVisible && containerRef.value) {
    if (cleanupFunctionRef.value) {
      cleanupFunctionRef.value();
      cleanupFunctionRef.value = null;
    }
    initializeWebGL();
  } else if (!newVisible && cleanupFunctionRef.value) {
    if (animationIdRef.value) {
      cancelAnimationFrame(animationIdRef.value);
      animationIdRef.value = null;
    }
  }
});

watch(
  [
    () => props.raysColor,
    () => props.raysSpeed,
    () => props.lightSpread,
    () => props.raysOrigin,
    () => props.rayLength,
    () => props.pulsating,
    () => props.fadeDistance,
    () => props.saturation,
    () => props.mouseInfluence,
    () => props.noiseAmount,
    () => props.distortion
  ],
  (): void => {
    if (!uniformsRef.value || !containerRef.value || !rendererRef.value) return;

    const u = uniformsRef.value;

    u.raysColor.value = rgbColor.value;
    u.raysSpeed.value = props.raysSpeed;
    u.lightSpread.value = props.lightSpread;
    u.rayLength.value = props.rayLength;
    u.pulsating.value = pulsatingValue.value;
    u.fadeDistance.value = props.fadeDistance;
    u.saturation.value = props.saturation;
    u.noiseAmount.value = props.noiseAmount;
    u.distortion.value = props.distortion;

    const [w, h] = u.iResolution.value;
    const { anchor, dir } = getAnchorAndDir(props.raysOrigin, w, h);
    baseRayDirRef.value = dir;
    u.rayPos.value = anchor;
    u.rayDir.value = computeFinalRayDir(
      dir,
      anchor,
      w,
      h,
      smoothMouseRef.value.x,
      smoothMouseRef.value.y,
      props.mouseInfluence
    );
  },
  { flush: 'post' }
);

watch(
  () => props.followMouse,
  (newFollowMouse: boolean): void => {
    if (newFollowMouse) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseThrottleId) {
        cancelAnimationFrame(mouseThrottleId);
        mouseThrottleId = null;
      }
    }
  },
  { immediate: true }
);

onUnmounted((): void => {
  if (observerRef.value) {
    observerRef.value.disconnect();
    observerRef.value = null;
  }

  if (cleanupFunctionRef.value) {
    cleanupFunctionRef.value();
    cleanupFunctionRef.value = null;
  }

  if (mouseThrottleId) {
    cancelAnimationFrame(mouseThrottleId);
    mouseThrottleId = null;
  }

  window.removeEventListener('mousemove', handleMouseMove);
});
</script>
