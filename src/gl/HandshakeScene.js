import * as THREE from 'three'
import glState from './glState'

const BG = new THREE.Color('#070a09')
const WHITE = new THREE.Color('#f2f5f3')
const ACCENT = new THREE.Color('#00ff94')
const DANGER = new THREE.Color('#ff4d3d')

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a, b, t) => a + (b - a) * t

function makeSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

// A tower of points: vertical stack of quantized layers — reads as chained blocks.
function towerGeometry(count, w, h, d, layers) {
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(Math.random() * layers)
    const yBase = (layer / (layers - 1) - 0.5) * h
    pos[i * 3] = (Math.random() - 0.5) * w
    pos[i * 3 + 1] = yBase + (Math.random() - 0.5) * (h / layers) * 0.55
    pos[i * 3 + 2] = (Math.random() - 0.5) * d
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  return geo
}

// Braided strand of points along a curve between the two towers.
function braidGeometry(curve, perStrand, strands, radius) {
  const count = perStrand * strands
  const pos = new Float32Array(count * 3)
  const normal = new THREE.Vector3()
  const binormal = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  let k = 0
  for (let s = 0; s < strands; s++) {
    const phase = (s / strands) * Math.PI * 2
    for (let i = 0; i < perStrand; i++) {
      const t = i / (perStrand - 1)
      const p = curve.getPoint(t)
      curve.getTangent(t, tangent)
      binormal.crossVectors(tangent, up).normalize()
      normal.crossVectors(binormal, tangent).normalize()
      const ang = t * Math.PI * 7 + phase
      const r = radius * Math.sin(t * Math.PI) // taper at ends
      p.addScaledVector(normal, Math.cos(ang) * r)
      p.addScaledVector(binormal, Math.sin(ang) * r)
      pos[k * 3] = p.x
      pos[k * 3 + 1] = p.y
      pos[k * 3 + 2] = p.z
      k++
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  return geo
}

// Jagged middleman cluster — spiky radial noise blob.
function middlemanGeometry(count, scale) {
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const dir = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5,
    ).normalize()
    const spike = Math.random() < 0.18 ? 1.9 : 1
    const r = (0.35 + Math.random() * 0.65) * scale * spike
    pos[i * 3] = dir.x * r
    pos[i * 3 + 1] = dir.y * r * 0.8
    pos[i * 3 + 2] = dir.z * r
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  return geo
}

const FOOTER_FRAG = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);
    const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));
    vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);
    vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);
    vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;
    vec3 x2=x0-i2+C.yyy;
    vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;
    vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);
    vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;
    vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);
    vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;
    vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
    vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);
    vec3 p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z);
    vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main(){
    float n = snoise(vec3(vUv * 2.6, uTime * 0.05));
    n = n * 0.5 + 0.5;
    n = n * 0.72 + 0.28 * snoise(vec3(vUv * 6.5, uTime * 0.08));
    float vig = 1.0 - smoothstep(0.2, 0.95, distance(vUv, vec2(0.5, 0.38)));
    float mask = pow(max(n, 0.0), 2.9) * vig;
    vec3 col = mix(uColorA, uColorB, mask * 0.8);
    gl_FragColor = vec4(col, uProgress * mask * 0.62);
  }
`

const FOOTER_VERT = `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export default class HandshakeScene {
  constructor(canvas) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(BG, 1)
    this.renderer.autoClear = false

    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.Fog(BG, 14, 30)
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
    this.camera.position.set(0, 0.4, 14)

    this.mouse = { x: 0, y: 0 }
    this.smooth = {
      braid: 1,
      braidGreen: 0,
      drift: 0,
      mid: 0,
      opacity: 1,
      flashL: 0,
      flashR: 0,
    }
    this.packets = []
    this.spawnTimer = 0
    this.spawnDir = 1
    this.time = 0
    this.running = false

    this.sprite = makeSprite()
    this.build()
    this.buildFooterQuad()

    this.onResize = this.resize.bind(this)
    this.onMouse = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      this.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('resize', this.onResize)
    window.addEventListener('mousemove', this.onMouse, { passive: true })
    this.resize()
  }

  build() {
    const mat = (size, color, opacity) =>
      new THREE.PointsMaterial({
        size,
        map: this.sprite,
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })

    this.towerLMat = mat(0.085, WHITE.clone(), 0.32)
    this.towerRMat = mat(0.085, WHITE.clone(), 0.32)
    this.towerL = new THREE.Points(towerGeometry(2600, 2.0, 5.2, 2.0, 13), this.towerLMat)
    this.towerR = new THREE.Points(towerGeometry(2600, 2.0, 5.2, 2.0, 13), this.towerRMat)
    this.towerBaseX = 5.4
    this.towerL.position.set(-this.towerBaseX, 0, 0)
    this.towerR.position.set(this.towerBaseX, 0, 0)
    this.scene.add(this.towerL, this.towerR)

    this.curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.4, 0.6, 0),
      new THREE.Vector3(-1.6, 1.15, 0.4),
      new THREE.Vector3(1.6, 0.2, -0.4),
      new THREE.Vector3(4.4, 0.8, 0),
    ])
    this.braidMat = mat(0.05, WHITE.clone(), 0.22)
    this.braid = new THREE.Points(braidGeometry(this.curve, 220, 3, 0.16), this.braidMat)
    this.scene.add(this.braid)

    this.midMat = mat(0.075, DANGER.clone(), 0)
    this.middleman = new THREE.Points(middlemanGeometry(900, 1.5), this.midMat)
    this.middleman.position.set(0, 0.5, 0)
    this.scene.add(this.middleman)

    // detour routes through the middleman, visible only during beat B
    const detour = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.4, 0.6, 0),
      new THREE.Vector3(-2.0, 1.6, 0.3),
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(2.0, 1.6, -0.3),
      new THREE.Vector3(4.4, 0.8, 0),
    ])
    this.detourMat = mat(0.04, DANGER.clone(), 0)
    this.detour = new THREE.Points(braidGeometry(detour, 200, 2, 0.08), this.detourMat)
    this.scene.add(this.detour)

    this.packetMat = mat(0.16, ACCENT.clone(), 0.95)
  }

  buildFooterQuad() {
    this.footerUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uColorA: { value: BG.clone() },
      uColorB: { value: ACCENT.clone() },
    }
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: FOOTER_VERT,
        fragmentShader: FOOTER_FRAG,
        uniforms: this.footerUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    )
    this.footerScene = new THREE.Scene()
    this.footerScene.add(quad)
    this.footerCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  }

  spawnPacket(dir) {
    const count = 12
    const pos = new Float32Array(count * 3)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pts = new THREE.Points(geo, this.packetMat)
    const jitter = []
    for (let i = 0; i < count; i++) {
      jitter.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.34,
          (Math.random() - 0.5) * 0.34,
          (Math.random() - 0.5) * 0.34,
        ),
      )
    }
    this.scene.add(pts)
    this.packets.push({ pts, geo, t: dir === 1 ? 0 : 1, dir, jitter, speed: 0.0042 })
  }

  updatePackets(active) {
    this.spawnTimer -= 1
    if (active && this.spawnTimer <= 0 && this.packets.length < 3) {
      this.spawnPacket(this.spawnDir)
      this.spawnDir *= -1
      this.spawnTimer = 150 + Math.random() * 90
    }
    const tmp = new THREE.Vector3()
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i]
      p.t += p.speed * p.dir
      const done = p.dir === 1 ? p.t >= 1 : p.t <= 0
      const tt = clamp01(p.t)
      this.curve.getPoint(tt, tmp)
      const arr = p.geo.attributes.position.array
      // mid-route the proof envelope tightens around the packet
      const seal = 1 - 0.65 * Math.sin(tt * Math.PI)
      for (let j = 0; j < p.jitter.length; j++) {
        const wob = Math.sin(this.time * 4 + j) * 0.04
        arr[j * 3] = tmp.x + p.jitter[j].x * seal + wob
        arr[j * 3 + 1] = tmp.y + p.jitter[j].y * seal - wob
        arr[j * 3 + 2] = tmp.z + p.jitter[j].z * seal
      }
      p.geo.attributes.position.needsUpdate = true
      if (done) {
        if (p.dir === 1) this.smooth.flashR = 1
        else this.smooth.flashL = 1
        this.scene.remove(p.pts)
        p.geo.dispose()
        this.packets.splice(i, 1)
      }
    }
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // pull camera back on portrait screens so both towers stay in frame
    this.camera.position.z = w / h < 1 ? 20 : 14
    this.baseZ = this.camera.position.z
    this.camera.updateProjectionMatrix()
  }

  start() {
    if (this.running) return
    this.running = true
    this.clock = new THREE.Clock()
    const loop = () => {
      if (!this.running) return
      this.raf = requestAnimationFrame(loop)
      this.tick(this.clock.getDelta())
    }
    loop()
  }

  tick(dt) {
    this.time += dt
    const s = this.smooth
    const story = glState.story
    const inStory = story >= 0 && story < 3

    // ---- derive targets from scroll state ----
    const driftT = inStory
      ? smoothstep(0.05, 0.75, story) - smoothstep(2.05, 2.7, story)
      : 0
    const midT = inStory ? smoothstep(1.02, 1.4, story) - smoothstep(1.95, 2.45, story) : 0
    const reconnectT = inStory ? smoothstep(2.1, 2.65, story) : story >= 3 ? 1 : 0
    const braidT = inStory
      ? Math.max(1 - smoothstep(0.05, 0.55, story), reconnectT)
      : 1
    const storyWindow = inStory
      ? Math.min(smoothstep(-0.15, 0.1, story), 1 - smoothstep(2.9, 3.05, story))
      : 0
    const opacityT = Math.max(
      1 - glState.heroProgress * 0.78,
      storyWindow * 0.9,
      0.22,
    )

    const k = 1 - Math.pow(0.001, dt) // framerate-independent smoothing
    s.drift = lerp(s.drift, driftT, k)
    s.mid = lerp(s.mid, midT, k)
    s.braid = lerp(s.braid, braidT, k)
    s.braidGreen = lerp(s.braidGreen, reconnectT, k)
    s.opacity = lerp(s.opacity, opacityT, k)
    s.flashL *= Math.pow(0.04, dt)
    s.flashR *= Math.pow(0.04, dt)

    // ---- apply ----
    const driftX = s.drift * 2.6
    this.towerL.position.x = -this.towerBaseX - driftX
    this.towerR.position.x = this.towerBaseX + driftX
    const bob = Math.sin(this.time * 0.5) * 0.08
    this.towerL.position.y = bob
    this.towerR.position.y = -bob
    this.towerL.rotation.y = this.time * 0.05
    this.towerR.rotation.y = -this.time * 0.05

    const towerOp = 0.32 * s.opacity
    this.towerLMat.opacity = towerOp + s.flashL * 0.5
    this.towerRMat.opacity = towerOp + s.flashR * 0.5
    this.towerLMat.size = 0.085 * (1 + s.flashL * 0.7)
    this.towerRMat.size = 0.085 * (1 + s.flashR * 0.7)
    this.towerLMat.color.copy(WHITE).lerp(ACCENT, Math.max(s.flashL, s.braidGreen * 0.35))
    this.towerRMat.color.copy(WHITE).lerp(ACCENT, Math.max(s.flashR, s.braidGreen * 0.35))
    // beat B: the scene bruises toward danger
    this.towerLMat.color.lerp(DANGER, s.mid * 0.4)
    this.towerRMat.color.lerp(DANGER, s.mid * 0.4)

    this.braidMat.opacity = 0.22 * s.braid * s.opacity * (1 - s.mid)
    this.braidMat.color.copy(WHITE).lerp(ACCENT, s.braidGreen)
    this.braid.rotation.x = Math.sin(this.time * 0.3) * 0.05

    this.midMat.opacity = 0.5 * s.mid * s.opacity
    this.middleman.rotation.y = this.time * 0.25
    this.middleman.rotation.z = Math.sin(this.time * 0.7) * 0.12
    const midScale = 0.6 + s.mid * 0.4 + Math.sin(this.time * 2.1) * 0.03
    this.middleman.scale.setScalar(midScale)
    this.detourMat.opacity = 0.3 * s.mid * s.opacity

    const packetsActive =
      !glState.reduced &&
      s.braid > 0.5 &&
      s.mid < 0.2 &&
      glState.footerProgress < 0.5 &&
      !document.hidden
    this.updatePackets(packetsActive)
    this.packetMat.opacity = 0.95 * Math.min(1, s.opacity + 0.25)

    // camera: mouse parallax + slow hero dolly
    const px = this.mouse.x * 0.7
    const py = 0.4 + this.mouse.y * 0.45
    this.camera.position.x += (px - this.camera.position.x) * 0.06
    this.camera.position.y += (py - this.camera.position.y) * 0.06
    this.camera.position.z = this.baseZ + glState.heroProgress * 1.6
    this.camera.lookAt(0, 0.3, 0)

    // ---- render ----
    this.renderer.clear()
    this.renderer.render(this.scene, this.camera)
    if (glState.footerProgress > 0.005) {
      this.footerUniforms.uTime.value = this.time
      this.footerUniforms.uProgress.value = glState.footerProgress
      this.renderer.render(this.footerScene, this.footerCamera)
    }
  }

  dispose() {
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('mousemove', this.onMouse)
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose()
      if (o.material) o.material.dispose()
    })
    this.sprite.dispose()
    this.renderer.dispose()
  }
}
