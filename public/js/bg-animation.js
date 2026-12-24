(function () {
  const shaderCanvas = document.getElementById('bgShaderCanvas');
  const particlesCanvas = document.getElementById('bgParticlesCanvas');
  const videoEl = document.getElementById('bgVideoEl');
  const switcherToggle = document.getElementById('bgSwitcherToggle');
  const modeLabel = document.getElementById('bgModeLabel');

  if (!shaderCanvas || !particlesCanvas) return;

  const SCENES = ['aurora', 'cyber', 'plasma'];
  const SCENE_NAMES = {
    aurora: 'Cosmic Aurora',
    cyber: 'Cyber Horizon',
    plasma: 'Liquid Chrome',
  };

  const STORAGE_SCENE_KEY = 'dk_bg_scene';
  let activeScene = localStorage.getItem(STORAGE_SCENE_KEY) || 'aurora';
  if (!SCENES.includes(activeScene)) activeScene = 'aurora';

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  window.addEventListener('mousemove', (e) => {
    mouse.tx = e.clientX / Math.max(1, window.innerWidth);
    mouse.ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  // ---------------- WebGL2 / WebGL1 Fragment Shader Engine ----------------
  const gl = shaderCanvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  let uTime, uRes, uMouse, uMode;

  const VERT_SRC = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;
    uniform float u_time;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_mode;

    vec3 paletteAurora(float t) {
      vec3 a = vec3(0.06, 0.05, 0.09);
      vec3 b = vec3(0.28, 0.24, 0.34);
      vec3 c = vec3(1.0, 0.9, 0.8);
      vec3 d = vec3(0.15, 0.48, 0.72);
      return a + b * cos(6.28318 * (c * t + d));
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p *= 2.02;
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
      vec2 m = (u_mouse - 0.5) * 0.45;
      float t = u_time * 0.22;

      vec3 col = vec3(0.02, 0.02, 0.03);

      if (u_mode < 0.5) {
        // Scene 0: Cosmic Aurora & Flowing Light Ribbons
        vec2 q = vec2(fbm(p * 1.4 + vec2(t * 0.4, -t * 0.25) + m),
                      fbm(p * 1.4 + vec2(-t * 0.3, t * 0.35)));
        float f = fbm(p * 1.6 + q * 2.2 + vec2(t * 0.2, 0.0));
        float ribbon1 = exp(-12.0 * abs(p.y + 0.15 * sin(p.x * 2.5 + t * 2.0) - (f - 0.5) * 0.9));
        float ribbon2 = exp(-10.0 * abs(p.y - 0.18 * cos(p.x * 2.1 - t * 1.7) + (q.x - 0.5) * 0.8));

        col += vec3(0.08, 0.72, 0.65) * ribbon1 * 0.55;
        col += vec3(0.85, 0.32, 0.58) * ribbon2 * 0.48;
        col += vec3(0.95, 0.62, 0.22) * pow(f, 3.0) * 0.25;
        col += paletteAurora(f + t * 0.15) * 0.22;
      } else if (u_mode < 1.5) {
        // Scene 1: Cyber Horizon Waves & Volumetric Perspective Grid
        float horizon = uv.y - 0.38;
        if (horizon < 0.0) {
          float z = 0.28 / max(0.02, -horizon);
          float x = p.x * z * 1.4;
          float wave = sin(x * 1.8 + t * 3.0) * cos(z * 0.6 - t * 4.0) * 0.15;
          float gx = abs(fract(x * 0.7 + m.x) - 0.5);
          float gz = abs(fract(z * 0.6 - t * 2.4) - 0.5);
          float line = smoothstep(0.05, 0.0, min(gx, gz));
          float fade = exp(-z * 0.18);
          col += mix(vec3(0.95, 0.35, 0.25), vec3(0.15, 0.85, 0.78), sin(z * 0.25 + t) * 0.5 + 0.5) * line * fade * 0.85;
          col += vec3(0.12, 0.05, 0.14) * fade * (0.4 + wave);
        } else {
          float sun = exp(-7.5 * length(p - vec2(m.x * 0.6, 0.08)));
          float glow = exp(-5.0 * abs(horizon));
          col += vec3(0.98, 0.42, 0.28) * sun * 0.45;
          col += vec3(0.65, 0.22, 0.58) * glow * 0.4;
        }
      } else {
        // Scene 2: Liquid Iridescent Plasma
        vec2 z = p * 1.35 + m;
        for (int i = 0; i < 4; i++) {
          z += vec2(sin(z.y * 2.1 + t * 1.5), cos(z.x * 2.1 - t * 1.3)) * 0.42;
        }
        float v = sin(z.x * 2.0 + z.y * 1.8);
        vec3 irid = 0.5 + 0.5 * cos(v * 2.2 + vec3(0.0, 2.1, 4.2) + t);
        float spec = pow(max(0.0, 1.0 - abs(v)), 4.0);
        col += irid * 0.22 + vec3(1.0, 0.85, 0.7) * spec * 0.24;
      }

      // Mouse spotlight aura
      float cursorGlow = exp(-6.0 * length(uv - u_mouse));
      col += vec3(0.45, 0.35, 0.65) * cursorGlow * 0.16;

      // Subtle dark vignette for crisp foreground contrast
      float vig = smoothstep(1.35, 0.35, length(p));
      col *= (0.55 + 0.45 * vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  if (gl) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    uTime = gl.getUniformLocation(prog, 'u_time');
    uRes = gl.getUniformLocation(prog, 'u_res');
    uMouse = gl.getUniformLocation(prog, 'u_mouse');
    uMode = gl.getUniformLocation(prog, 'u_mode');
  }

  // ---------------- 2D Kinetic Particles Overlay ----------------
  const pCtx = particlesCanvas.getContext('2d');
  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00045,
    vy: (Math.random() - 0.5) * 0.00045 - 0.00015,
    r: Math.random() * 1.9 + 0.7,
    hue: Math.random() > 0.5 ? 'rgba(110, 231, 183, 0.55)' : 'rgba(244, 114, 182, 0.5)',
  }));

  function resizeCanvases() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    shaderCanvas.width = Math.floor(w * 0.65);
    shaderCanvas.height = Math.floor(h * 0.65);
    particlesCanvas.width = Math.floor(w * scale);
    particlesCanvas.height = Math.floor(h * scale);
    if (gl) gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
  }
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  const startMs = performance.now();
  function renderFrame(now) {
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    if (activeScene !== 'video') {
      if (gl) {
        const modeVal = activeScene === 'cyber' ? 1.0 : activeScene === 'plasma' ? 2.0 : 0.0;
        gl.uniform1f(uTime, (now - startMs) * 0.001);
        gl.uniform2f(uRes, shaderCanvas.width, shaderCanvas.height);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uMode, modeVal);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (pCtx) {
        const pw = particlesCanvas.width;
        const ph = particlesCanvas.height;
        pCtx.clearRect(0, 0, pw, ph);

        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.x = (pt.x + pt.vx + 1) % 1;
          pt.y = (pt.y + pt.vy + 1) % 1;
          const px = pt.x * pw;
          const py = pt.y * ph;

          pCtx.beginPath();
          pCtx.arc(px, py, pt.r, 0, Math.PI * 2);
          pCtx.fillStyle = pt.hue;
          pCtx.fill();

          // Subtle constellation line near cursor
          const dx = px - mouse.x * pw;
          const dy = py - (1 - mouse.y) * ph;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            pCtx.beginPath();
            pCtx.moveTo(px, py);
            pCtx.lineTo(mouse.x * pw, (1 - mouse.y) * ph);
            pCtx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 170) * 0.16})`;
            pCtx.lineWidth = 1;
            pCtx.stroke();
          }
        }
      }
    }

    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);

  // ---------------- One-Click Theme Cycler ----------------
  function applyScene(scene) {
    activeScene = scene;
    if (videoEl) videoEl.classList.add('is-hidden');
    shaderCanvas.classList.remove('is-hidden');
    particlesCanvas.classList.remove('is-hidden');
    if (modeLabel) modeLabel.textContent = 'Theme';
    localStorage.setItem(STORAGE_SCENE_KEY, scene);
  }

  applyScene(activeScene);

  if (switcherToggle) {
    switcherToggle.addEventListener('click', () => {
      const nextIdx = (SCENES.indexOf(activeScene) + 1) % SCENES.length;
      const nextScene = SCENES[nextIdx];
      applyScene(nextScene);
      if (window.showPortfolioToast) {
        window.showPortfolioToast(`Theme: ${SCENE_NAMES[nextScene]}`);
      }
    });
  }
})();
