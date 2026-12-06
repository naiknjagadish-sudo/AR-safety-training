/**
 * js/simulator.js
 * Three.js 3D + WebXR + Camera Overlay Simulator for Mining & Manufacturing Safety.
 *
 * Key engineering principles implemented here:
 * 1. Two distinct interactive 3D industrial scenes ('mining' and 'manufacturing'), each
 *    with 5 clickable 3D hazard props/markers, safety labels, instructions, and
 *    action-based scenario checkpoints.
 * 2. WebXR 'immersive-ar' capability detection prior to enabling AR, with graceful
 *    try/catch session handling and an explicit fallback for desktop/unsupported browsers.
 * 3. Optional Camera Preview Overlay fallback requested ONLY after user action,
 *    clearly labeled as an unanchored simulated overlay.
 * 4. Explicit disclaimer: virtual training scenes do NOT detect real-world hazards.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SCENES_DATA = {
  mining: {
    id: 'mining',
    title: 'Underground Mine Drift — Hazard Inspection',
    subtitle: 'Inspect the 5 simulated mine hazards, review safety instructions, and pass each checkpoint action.',
    background: 0x162231,
    fogColor: 0x162231,
    cameraPos: [0.6, 2.55, 9.2],
    targetPos: [0, 1.9, -3.5],
    hazards: [
      {
        id: 'mine-rock',
        code: 'M-01',
        shortLabel: 'Loose Roof Brow',
        title: 'Unstable Overhead Rock Brow',
        category: 'GROUND CONTROL',
        position: [-1.8, 3.85, -3.2],
        labelOffset: [0, 0.9, 0],
        color: 0xf59e0b,
        description: 'Fractured roof rock protrudes past the last timber/bolt support line along the haulage drift.',
        instruction: 'Keep strictly beneath supported ground. Never enter or reach past unsupported roof brows.',
        question: 'What is the safest immediate action when spotting this loose brow?',
        options: [
          'Barricade the drift from supported ground, warn crew, and report for qualified scaling/bolting',
          'Step beneath the rock briefly to probe it with a short hand bar',
          'Continue driving equipment underneath since the rock has not fallen yet'
        ],
        correctIndex: 0
      },
      {
        id: 'mine-cable',
        code: 'M-02',
        shortLabel: 'Cable in Water',
        title: 'Damaged Trailing Cable in Water',
        category: 'ELECTRICAL HAZARD',
        position: [-3.4, 0.25, 0.5],
        labelOffset: [0, 0.85, 0],
        color: 0xeab308,
        description: 'A high-voltage pump trailing cable dropped off its insulated hooks into a wet floor puddle with abraded outer sheathing.',
        instruction: 'Moisture reduces resistance and increases electrocution risk. Isolate before touching.',
        question: 'How should this submerged, damaged cable be handled?',
        options: [
          'Pick it up quickly wearing dry leather gloves',
          'Keep clear of the puddle, cordon off the zone, and call an authorized electrician to apply LOTO',
          'Kick the cable to the dry side with rubber boots'
        ],
        correctIndex: 1
      },
      {
        id: 'mine-vent',
        code: 'M-03',
        shortLabel: 'Torn Vent Duct',
        title: 'Torn Ventilation Duct & Gas Alert',
        category: 'VENTILATION / GAS',
        position: [3.7, 3.65, -4.5],
        labelOffset: [0, -0.5, 0],
        color: 0x38bdf8,
        description: 'The overhead auxiliary ventilation ducting has torn open, reducing fresh airflow while diesel exhaust accumulates.',
        instruction: 'Insufficient airflow allows CO, CH4, or low-oxygen pockets to accumulate rapidly.',
        question: 'If airflow stops and your personal gas monitor alarms, what must you do?',
        options: [
          'Silence the monitor and tape the duct yourself at the face',
          'Wait 10 minutes at the face to see if air clears',
          'Withdraw immediately to fresh intake air and notify mine control via radio'
        ],
        correctIndex: 2
      },
      {
        id: 'mine-lhd',
        code: 'M-04',
        shortLabel: 'Loader Blind Zone',
        title: 'LHD Loader Blind Zone Approach',
        category: 'MOBILE EQUIPMENT',
        position: [2.2, 0.9, -9.5],
        labelOffset: [0, 1.4, 0],
        color: 0xf97316,
        description: 'An underground mine cart / loader sits on the haulage rail with major rear and side operator blind zones.',
        instruction: 'Never enter a haulage vehicle travel envelope without positive radio and visual confirmation.',
        question: 'Before walking past active underground mobile machinery, what is required?',
        options: [
          'Positive eye contact + two-way radio confirmation that the vehicle is stopped and braked',
          'Squeezing past quickly along the rib wall',
          'Tapping the side of the machine as you walk by'
        ],
        correctIndex: 0
      },
      {
        id: 'mine-access',
        code: 'M-05',
        shortLabel: 'Broken Barricade',
        title: 'Broken Barricade at Abandoned Stub',
        category: 'UNSAFE ACCESS',
        position: [5.0, 1.4, 2.5],
        labelOffset: [-0.4, 1.2, 0],
        color: 0xef4444,
        description: 'Warning tape across an unventilated side drift has snapped, leaving an uninspected entry exposed.',
        instruction: 'Unventilated abandoned headings can contain fatal oxygen-deficient atmospheres.',
        question: 'What is the proper response to a downed warning barricade?',
        options: [
          'Walk inside 5 meters with a cap lamp to check for missing tools',
          'Stay out, restore a visible warning barrier from safe ground, and notify supervision',
          'Ignore it if no one is scheduled in that stub today'
        ],
        correctIndex: 1
      }
    ]
  },

  manufacturing: {
    id: 'manufacturing',
    title: 'Manufacturing Workshop Floor — Safety Audit',
    subtitle: 'Inspect the 5 simulated factory floor hazards, check machine safety rules, and pass each checkpoint.',
    background: 0x1c2738,
    fogColor: 0x1c2738,
    cameraPos: [5.4, 4.1, 8.8],
    targetPos: [0, 1.4, -1.8],
    hazards: [
      {
        id: 'mfg-guard',
        code: 'F-01',
        shortLabel: 'Unguarded Lathe',
        title: 'Open Guard on Rotating Lathe Spindle',
        category: 'MACHINE GUARDING',
        position: [-3.4, 1.45, -2.5],
        labelOffset: [0, 1.15, 0],
        color: 0xef4444,
        description: 'The safety chuck shield is swung open on an energized CNC/manual lathe assembly, exposing a spinning spindle hazard.',
        instruction: 'Never run machinery with guards opened or bypassed, and never wear gloves near exposed rotating spindles.',
        question: 'What must happen before reaching near the chuck or spindle area?',
        options: [
          'Stop the machine, apply full Lockout/Tagout (LOTO) isolation, verify zero motion, and restore the guard',
          'Put on thick leather gloves to shield your fingers while running',
          'Hold the E-stop button with one hand while adjusting the part'
        ],
        correctIndex: 0
      },
      {
        id: 'mfg-spill',
        code: 'F-02',
        shortLabel: 'Oil Spill',
        title: 'Hydraulic Oil Spill in Pedestrian Aisle',
        category: 'HOUSEKEEPING / SLIP',
        position: [0.4, 0.1, 2.2],
        labelOffset: [0, 0.85, 0],
        color: 0x38bdf8,
        description: 'Hydraulic fluid leaked onto the yellow-striped factory walkway, creating a severe slip-and-fall hazard.',
        instruction: 'Immediate barricading and spill-kit absorption prevent slips and drainage contamination.',
        question: 'What is the correct sequence for cleaning this oil spill?',
        options: [
          'Wash it into the floor storm drain with a water hose',
          'Set out warning cones, isolate/report the leak, and absorb with spill-kit pads',
          'Cover it with cardboard scraps and keep forklifts moving'
        ],
        correctIndex: 1
      },
      {
        id: 'mfg-cable',
        code: 'F-03',
        shortLabel: 'Frayed 240V Cord',
        title: 'Frayed 240V Cable Across Walkway',
        category: 'ELECTRICAL SAFETY',
        position: [-0.8, 0.2, -5.2],
        labelOffset: [0, 0.85, 0],
        color: 0xf59e0b,
        description: 'An unguarded power cord routed across the shop floor has damaged outer insulation exposing inner conductors.',
        instruction: 'Damaged cords create both trip and electrocution risks.',
        question: 'How should a frayed workshop power cable be addressed?',
        options: [
          'Wrap clear packing tape over the damage and finish the job',
          'De-energize safely, tag the cord out of service immediately, and report for replacement',
          'Step over it carefully until shift change'
        ],
        correctIndex: 1
      },
      {
        id: 'mfg-storage',
        code: 'F-04',
        shortLabel: 'Leaning Pallets',
        title: 'Leaning Pallet Stack Blocking Panel',
        category: 'MATERIAL STORAGE',
        position: [4.5, 1.9, -4.0],
        labelOffset: [-0.2, 1.35, 0],
        color: 0xf97316,
        description: 'Unstrapped heavy crates are stacked asymmetrically in front of the electrical breaker cabinet.',
        instruction: 'Maintain clear breaker clearance and keep stacked materials stable and banded.',
        question: 'Why is stacking pallets in front of an electrical cabinet hazardous?',
        options: [
          'It slows down floor sweeping only',
          'It creates tip-over crush risk AND blocks emergency power shutoff access',
          'It is fine as long as the cabinet door is locked'
        ],
        correctIndex: 1
      },
      {
        id: 'mfg-fire',
        code: 'F-05',
        shortLabel: 'Solvents & Sparks',
        title: 'Solvent Drums Near Grinding Spark Zone',
        category: 'FIRE PREVENTION',
        position: [3.6, 1.0, 2.8],
        labelOffset: [0, 1.2, 0],
        color: 0xeab308,
        description: 'Flammable solvent drums are sitting beside a grinding bench without spark containment or fire-cabinet storage.',
        instruction: 'Grinding sparks travel meters away and can ignite flammable vapors instantaneously.',
        question: 'Before starting any grinding or welding hot work here, what is mandatory?',
        options: [
          'Halt hot work, remove flammables to an approved safety cabinet, verify Hot Work Permit & fire extinguisher access',
          'Point sparks slightly downward toward the concrete',
          'Keep a bucket of water beside the solvent drums'
        ],
        correctIndex: 0
      }
    ]
  }
};

class SafeSimulatorController {
  constructor() {
    this.mounted = false;
    this.activeSceneKey = 'mining';
    this.showLabels = true;
    this.selectedHazardId = null;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.sceneRoot = null;
    this.hazardObjects = new Map();
    this.rotatingParts = [];
    this.labelElements = new Map();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.cameraStream = null;
    this.cameraOverlayActive = false;
    this.xrSession = null;
    this.xrSupported = false;
    this.xrScaleGroup = null;

    this.els = {};
    this.resizeHandler = () => this.onResize();
    this.pointerDownHandler = e => this.onPointerDown(e);
    this.pointerUpHandler = e => this.onPointerUp(e);
    this.pointerStart = { x: 0, y: 0 };
  }

  /**
   * Detect browser capabilities honestly before user attempts WebXR or Camera features.
   */
  async detectCapabilities() {
    const isSecure = Boolean(window.isSecureContext);
    const hasWebGL = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
      } catch {
        return false;
      }
    })();
    const hasCameraApi = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    let xrSupported = false;
    let xrDetail = 'navigator.xr not present in this browser';

    if ('xr' in navigator && navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
      try {
        xrSupported = await navigator.xr.isSessionSupported('immersive-ar');
        xrDetail = xrSupported
          ? 'immersive-ar session supported on this device'
          : 'WebXR API present, but immersive-ar hardware/runtime unavailable (desktop fallback active)';
      } catch (err) {
        xrDetail = 'WebXR capability check failed: ' + err.message;
      }
    }

    this.xrSupported = xrSupported;
    return { isSecure, hasWebGL, hasCameraApi, xrSupported, xrDetail };
  }

  async mount(domRefs, initialScene = 'mining') {
    this.unmount();
    this.els = domRefs;
    this.activeSceneKey = SCENES_DATA[initialScene] ? initialScene : 'mining';

    const caps = await this.detectCapabilities();
    this.renderCapabilityBadges(caps);

    if (!caps.hasWebGL) {
      if (this.els.fallbackPanel) {
        this.els.fallbackPanel.classList.add('visible');
      }
      return;
    }

    this.initThree();
    this.buildScene(this.activeSceneKey);
    this.mounted = true;

    window.addEventListener('resize', this.resizeHandler);
    this.renderer.domElement.addEventListener('pointerdown', this.pointerDownHandler);
    this.renderer.domElement.addEventListener('pointerup', this.pointerUpHandler);

    // Use setAnimationLoop so both standard 3D rendering and WebXR sessions work seamlessly
    this.renderer.setAnimationLoop(() => this.renderFrame());
    this.refreshInspectorAndCheckpoints();
  }

  unmount() {
    this.stopCameraOverlay();
    if (this.xrSession) {
      try {
        this.xrSession.end();
      } catch {}
      this.xrSession = null;
    }
    if (this.renderer) {
      this.renderer.setAnimationLoop(null);
      this.renderer.domElement?.removeEventListener('pointerdown', this.pointerDownHandler);
      this.renderer.domElement?.removeEventListener('pointerup', this.pointerUpHandler);
      this.renderer.dispose();
    }
    window.removeEventListener('resize', this.resizeHandler);
    if (this.els.canvasHost) {
      this.els.canvasHost.innerHTML = '';
    }
    if (this.els.labelsLayer) {
      this.els.labelsLayer.innerHTML = '';
    }
    this.hazardObjects.clear();
    this.labelElements.clear();
    this.rotatingParts = [];
    this.mounted = false;
  }

  initThree() {
    const host = this.els.canvasHost;
    const width = host.clientWidth || 720;
    const height = host.clientHeight || 500;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, width / height, 0.05, 120);

    // Enable alpha: true so camera preview fallback can show behind transparent canvas
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.xr.enabled = true;

    host.innerHTML = '';
    host.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 24;
    this.controls.maxPolarAngle = Math.PI * 0.49;

    this.xrScaleGroup = new THREE.Group();
    this.scene.add(this.xrScaleGroup);
  }

  setScene(sceneKey) {
    if (!SCENES_DATA[sceneKey]) return;
    this.activeSceneKey = sceneKey;
    this.selectedHazardId = null;
    if (this.mounted) {
      this.buildScene(sceneKey);
      this.refreshInspectorAndCheckpoints();
    }
  }

  buildScene(sceneKey) {
    const cfg = SCENES_DATA[sceneKey];

    // Clear old scene children inside xrScaleGroup
    while (this.xrScaleGroup.children.length > 0) {
      this.xrScaleGroup.remove(this.xrScaleGroup.children[0]);
    }
    this.hazardObjects.clear();
    this.labelElements.clear();
    this.rotatingParts = [];
    if (this.els.labelsLayer) this.els.labelsLayer.innerHTML = '';

    // Keep transparent background when Camera Overlay or WebXR is active
    if (this.cameraOverlayActive || this.xrSession) {
      this.scene.background = null;
      this.scene.fog = null;
    } else {
      this.scene.background = new THREE.Color(cfg.background);
      this.scene.fog = new THREE.Fog(cfg.fogColor, 18, 46);
    }

    // Standard ambient + key lighting
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x334155, 2.2);
    this.xrScaleGroup.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
    dirLight.position.set(6, 12, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    this.xrScaleGroup.add(dirLight);

    this.sceneRoot = new THREE.Group();
    this.xrScaleGroup.add(this.sceneRoot);

    if (sceneKey === 'mining') {
      this.populateMiningEnvironment();
    } else {
      this.populateManufacturingEnvironment();
    }

    // Reset camera position
    this.camera.position.set(...cfg.cameraPos);
    this.controls.target.set(...cfg.targetPos);
    this.controls.update();

    if (this.els.sceneHeading) {
      this.els.sceneHeading.textContent = cfg.title;
    }
    if (this.els.sceneSubheading) {
      this.els.sceneSubheading.textContent = cfg.subtitle;
    }
  }

  addBox(geoArgs, color, pos, opts = {}) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.8,
      metalness: opts.metalness ?? 0.1
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...geoArgs), mat);
    mesh.position.set(...pos);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.rotation) mesh.rotation.set(...opts.rotation);
    this.sceneRoot.add(mesh);
    return mesh;
  }

  addInwardWall(w, h, color, pos, rotY, rotX = 0) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.FrontSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.rotation.set(rotX, rotY, 0);
    mesh.receiveShadow = true;
    this.sceneRoot.add(mesh);
    return mesh;
  }

  populateMiningEnvironment() {
    // Tunnel floor + inward-facing single-sided rock walls & roof (auto-cutaway from outside)
    this.addBox([11.6, 0.35, 30], 0x525046, [0, -0.18, -3]);
    this.addInwardWall(30, 5.2, 0x3e444b, [-5.6, 2.6, -3], Math.PI / 2);
    this.addInwardWall(30, 5.2, 0x3e444b, [5.6, 2.6, -3], -Math.PI / 2);
    this.addInwardWall(11.6, 30, 0x2c333b, [0, 5.1, -3], 0, Math.PI / 2);
    this.addInwardWall(11.6, 5.2, 0x293038, [0, 2.6, -18], 0);

    // Faceted rock blocks along tunnel ribs
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x586069, roughness: 0.92 });
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -16 + (i % 9) * 2.8;
      const y = 1.0 + (i % 3) * 0.9;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), rockMat);
      rock.position.set(side * 5.2, y, z);
      rock.rotation.set(i * 0.4, i * 0.6, 0.2);
      this.sceneRoot.add(rock);
    }

    // Timber / steel drift support sets
    for (let z = -14; z <= 8; z += 4.5) {
      this.addBox([0.28, 4.6, 0.32], 0x7c5b3e, [-4.8, 2.2, z]);
      this.addBox([0.28, 4.6, 0.32], 0x7c5b3e, [4.8, 2.2, z]);
      this.addBox([9.9, 0.3, 0.34], 0x7c5b3e, [0, 4.45, z]);
    }

    // Steel rails & sleepers
    for (const x of [-0.95, 0.95]) {
      this.addBox([0.1, 0.1, 26], 0x94a3b8, [x, 0.06, -3], { roughness: 0.35, metalness: 0.75 });
    }
    for (let z = -15; z <= 9; z += 1.2) {
      this.addBox([2.3, 0.09, 0.22], 0x5c432d, [0, 0.01, z]);
    }

    // Warm overhead drift lights
    for (const z of [-11, -3, 5]) {
      this.addBox([0.65, 0.14, 0.25], 0xfde68a, [0, 4.78, z], { castShadow: false });
      const pt = new THREE.PointLight(0xffd28a, 24, 15);
      pt.position.set(0, 4.25, z);
      this.sceneRoot.add(pt);
    }

    // --- 5 Specific Mining Hazard Props + Selectable Markers ---
    // H1: Loose overhead rock brow
    const looseSlab = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95, 1),
      new THREE.MeshStandardMaterial({ color: 0x7c7465, roughness: 0.9 })
    );
    looseSlab.position.set(-1.8, 4.2, -3.2);
    looseSlab.scale.set(1.5, 0.55, 0.95);
    this.sceneRoot.add(looseSlab);

    // H2: Wet puddle + yellow trailing cable
    const puddle = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 28),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.78 })
    );
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(-3.4, 0.02, 0.5);
    this.sceneRoot.add(puddle);

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, 0.14, 1.8),
      new THREE.Vector3(-3.6, 0.12, 0.7),
      new THREE.Vector3(-3.2, 0.12, 0.2),
      new THREE.Vector3(-2.5, 0.14, -1.0)
    ]);
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 28, 0.075, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    this.sceneRoot.add(cable);

    // H3: Overhead ventilation duct with tear gap
    const ductMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
    const ductA = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 7, 16), ductMat);
    ductA.rotation.x = Math.PI / 2;
    ductA.position.set(3.7, 3.85, -9.2);
    this.sceneRoot.add(ductA);
    const ductB = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 6.5, 16), ductMat);
    ductB.rotation.x = Math.PI / 2;
    ductB.position.set(3.7, 3.85, -0.5);
    this.sceneRoot.add(ductB);

    // H4: Underground haulage loader / cart in far drift
    this.addBox([2.0, 1.15, 2.8], 0xf59e0b, [2.2, 0.75, -9.5], { roughness: 0.45, metalness: 0.35 });
    this.addBox([2.1, 0.55, 1.0], 0x334155, [2.2, 0.4, -7.8], { roughness: 0.5, metalness: 0.6 });
    for (const x of [1.2, 3.2]) {
      for (const z of [-10.4, -8.5]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.36, 0.25, 16),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.36, z);
        this.sceneRoot.add(wheel);
      }
    }

    // H5: Abandoned side stub & fallen warning post
    this.addBox([0.15, 2.2, 0.15], 0xef4444, [4.9, 1.1, 1.2]);
    this.addBox([0.15, 0.15, 2.3], 0xef4444, [5.0, 0.1, 2.5], { rotation: [0, 0.25, 0] });

    // Attach selectable beacons + labels for all 5 hazards
    this.attachSceneMarkers('mining');
  }

  populateManufacturingEnvironment() {
    // Concrete floor + yellow safety aisle lines
    this.addBox([16, 0.3, 24], 0x64748b, [0, -0.15, -2], { roughness: 0.85 });
    this.addBox([0.16, 0.02, 20], 0xfacc15, [-1.4, 0.01, -2], { castShadow: false });
    this.addBox([0.16, 0.02, 20], 0xfacc15, [1.4, 0.01, -2], { castShadow: false });

    // Back & side factory walls (inward single-sided for automatic cutaway during orbit)
    this.addInwardWall(16, 6, 0x334155, [0, 3, -12], 0);
    this.addInwardWall(24, 6, 0x475569, [-8, 3, -2], Math.PI / 2);
    this.addInwardWall(24, 6, 0x475569, [8, 3, -2], -Math.PI / 2);

    // Overhead industrial lighting
    for (const z of [-8, -2, 4]) {
      this.addBox([2.4, 0.15, 0.45], 0xf8fafc, [0, 5.6, z], { castShadow: false });
      const pt = new THREE.PointLight(0xf8fafc, 16, 14);
      pt.position.set(0, 5.2, z);
      this.sceneRoot.add(pt);
    }

    // F1: Lathe / CNC workstation with rotating exposed spindle + open guard
    this.addBox([2.4, 1.1, 1.5], 0x1e3a5f, [-3.6, 0.55, -2.5], { metalness: 0.4 });
    this.addBox([0.75, 0.8, 1.1], 0x334155, [-4.3, 1.45, -2.5]);
    const chuck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.45, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 })
    );
    chuck.rotation.z = Math.PI / 2;
    chuck.position.set(-3.65, 1.45, -2.5);
    this.sceneRoot.add(chuck);
    this.rotatingParts.push(chuck); // Animates to show moving spindle hazard!

    // Swung-open red guard door
    this.addBox([0.08, 0.65, 0.9], 0xef4444, [-3.2, 1.5, -1.6], { rotation: [0, 0.9, 0] });

    // F2: Hydraulic oil puddle in yellow walkway
    const oil = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 28),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.5 })
    );
    oil.rotation.x = -Math.PI / 2;
    oil.scale.set(1.2, 0.85, 1);
    oil.position.set(0.4, 0.02, 2.2);
    this.sceneRoot.add(oil);

    // F3: Damaged 240V cable across shop aisle
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.5, 0.08, -5.0),
      new THREE.Vector3(-0.8, 0.08, -5.2),
      new THREE.Vector3(1.2, 0.08, -5.4)
    ]);
    const cord = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 24, 0.06, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
    );
    this.sceneRoot.add(cord);

    // F4: Electrical panel on wall + tilted stacked pallets blocking it
    this.addBox([1.2, 1.8, 0.25], 0x94a3b8, [5.0, 2.0, -4.6]);
    this.addBox([1.3, 0.7, 1.1], 0x9a6b3e, [4.5, 0.35, -4.0]);
    this.addBox([1.3, 0.7, 1.1], 0xb07c49, [4.5, 1.08, -3.95], { rotation: [0, 0.06, -0.07] });
    this.addBox([1.1, 0.65, 0.95], 0xc08952, [4.42, 1.78, -3.88], { rotation: [0, -0.08, -0.14] });

    // F5: Grinding bench + nearby red flammable solvent drums
    this.addBox([1.8, 0.95, 1.0], 0x475569, [3.6, 0.48, 0.8]);
    for (const zOff of [2.4, 3.3]) {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 1.05, 18),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.3 })
      );
      drum.position.set(3.6, 0.53, zOff);
      this.sceneRoot.add(drum);
    }

    this.attachSceneMarkers('manufacturing');
  }

  attachSceneMarkers(sceneKey) {
    const cfg = SCENES_DATA[sceneKey];
    const completedList = window.FORGESAFE_STORAGE.getState().completedSimCheckpoints[sceneKey] || [];

    cfg.hazards.forEach(h => {
      const isDone = completedList.includes(h.id);
      const color = isDone ? 0x16a34a : h.color;

      const group = new THREE.Group();
      group.position.set(...h.position);
      group.userData = { hazardId: h.id };
      this.sceneRoot.add(group);

      const beaconMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        roughness: 0.35
      });

      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), beaconMat);
      beacon.position.y = 0.52;
      beacon.castShadow = true;
      group.add(beacon);

      const ringMat = new THREE.MeshBasicMaterial({ color });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 8, 28), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.08;
      group.add(ring);

      group.traverse(obj => {
        if (obj.isMesh) {
          obj.userData.hazardId = h.id;
        }
      });

      this.hazardObjects.set(h.id, { group, beacon, ring, data: h, done: isDone });

      // Projected HTML label button
      if (this.els.labelsLayer) {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'sim-pin-label' + (isDone ? ' done' : '');
        pin.textContent = `${h.code}: ${h.shortLabel || h.title}`;
        pin.addEventListener('click', () => this.selectHazard(h.id));
        this.els.labelsLayer.appendChild(pin);
        this.labelElements.set(h.id, pin);
      }
    });
  }

  onPointerDown(e) {
    this.pointerStart = { x: e.clientX, y: e.clientY };
  }

  onPointerUp(e) {
    // Only treat as a click if pointer did not drag OrbitControls
    const dx = e.clientX - this.pointerStart.x;
    const dy = e.clientY - this.pointerStart.y;
    if (Math.hypot(dx, dy) > 7) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.sceneRoot.children, true);
    for (const hit of hits) {
      let node = hit.object;
      while (node && !node.userData.hazardId) {
        node = node.parent;
      }
      if (node && node.userData.hazardId) {
        this.selectHazard(node.userData.hazardId);
        return;
      }
    }
  }

  selectHazard(hazardId) {
    const entry = this.hazardObjects.get(hazardId);
    if (!entry) return;
    this.selectedHazardId = hazardId;
    this.refreshInspectorAndCheckpoints();
  }

  focusHazard(hazardId) {
    const entry = this.hazardObjects.get(hazardId);
    if (!entry) return;
    this.selectHazard(hazardId);
    const pos = entry.data.position;
    this.controls.target.set(pos[0], Math.max(0.5, pos[1]), pos[2]);
    this.camera.position.set(pos[0] + 4.2, pos[1] + 2.6, pos[2] + 4.8);
    this.controls.update();
  }

  resetCamera() {
    const cfg = SCENES_DATA[this.activeSceneKey];
    this.camera.position.set(...cfg.cameraPos);
    this.controls.target.set(...cfg.targetPos);
    this.controls.update();
  }

  toggleLabels() {
    this.showLabels = !this.showLabels;
    if (this.els.labelsLayer) {
      this.els.labelsLayer.style.display = this.showLabels ? 'block' : 'none';
    }
    return this.showLabels;
  }

  submitCheckpointAnswer(hazardId, selectedIdx) {
    const entry = this.hazardObjects.get(hazardId);
    if (!entry) return { ok: false };
    const isCorrect = selectedIdx === entry.data.correctIndex;
    if (isCorrect) {
      entry.done = true;
      entry.beacon.material.color.set(0x16a34a);
      entry.beacon.material.emissive.set(0x15803d);
      entry.ring.material.color.set(0x16a34a);

      const pin = this.labelElements.get(hazardId);
      if (pin) pin.classList.add('done');

      window.FORGESAFE_STORAGE.recordSimCheckpoint(
        this.activeSceneKey,
        hazardId,
        entry.data.title
      );
      this.refreshInspectorAndCheckpoints();
    }
    return {
      ok: isCorrect,
      correctIndex: entry.data.correctIndex
    };
  }

  refreshInspectorAndCheckpoints() {
    if (!this.els.checkpointsHost || !this.els.inspectorHost) return;
    const cfg = SCENES_DATA[this.activeSceneKey];
    const doneIds = window.FORGESAFE_STORAGE.getState().completedSimCheckpoints[this.activeSceneKey] || [];

    // Progress bar & count
    if (this.els.sceneScoreText) {
      this.els.sceneScoreText.textContent = `${doneIds.length} / ${cfg.hazards.length} Checkpoints`;
    }
    if (this.els.sceneProgressBar) {
      this.els.sceneProgressBar.style.width = `${Math.round((doneIds.length / cfg.hazards.length) * 100)}%`;
    }

    // Checkpoints list
    this.els.checkpointsHost.innerHTML = cfg.hazards.map(h => {
      const done = doneIds.includes(h.id);
      const active = this.selectedHazardId === h.id;
      return `
        <button type="button" class="sim-checkpoint-item ${active ? 'active' : ''} ${done ? 'done' : ''}" data-focus-hazard="${h.id}">
          <span>${h.code} · ${h.title}</span>
          <span class="badge ${done ? 'badge-safe' : 'badge-amber'}">${done ? 'Passed' : 'Inspect'}</span>
        </button>
      `;
    }).join('');

    this.els.checkpointsHost.querySelectorAll('[data-focus-hazard]').forEach(btn => {
      btn.addEventListener('click', () => this.focusHazard(btn.dataset.focusHazard));
    });

    // Inspector pane
    if (!this.selectedHazardId) {
      this.els.inspectorHost.innerHTML = `
        <div class="notice-box">
          <strong>Select any 3D hazard marker</strong> in the scene (or click a checkpoint above) to inspect safety labels, instructions, and complete its checkpoint question.
        </div>
      `;
      return;
    }

    const entry = this.hazardObjects.get(this.selectedHazardId);
    if (!entry) return;
    const h = entry.data;
    const isDone = doneIds.includes(h.id);

    this.els.inspectorHost.innerHTML = `
      <div class="stack-md">
        <div>
          <span class="badge badge-amber">${h.category}</span>
          <h3 style="margin:8px 0 4px; font-size:16px; color:var(--text-heading);">${h.code}: ${h.title}</h3>
          <p style="margin:0; font-size:13px; color:var(--text-secondary);">${h.description}</p>
        </div>
        <div class="notice-box amber">
          <strong>Safety Instruction:</strong> ${h.instruction}
        </div>
        <div>
          <strong style="display:block; font-size:13px; color:var(--text-heading); margin-bottom:8px;">Checkpoint Verification: ${h.question}</strong>
          <div class="option-list" id="simQuestionOptions">
            ${h.options.map((opt, idx) => `
              <button type="button" class="option-btn ${isDone && idx === h.correctIndex ? 'correct' : ''}" data-sim-opt="${idx}" ${isDone ? 'disabled' : ''}>
                <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>
          <div id="simOptionFeedback">
            ${isDone ? '<div class="feedback-panel correct"><strong>Checkpoint Passed:</strong> Recorded in local progress history.</div>' : ''}
          </div>
        </div>
      </div>
    `;

    if (!isDone) {
      const optBtns = this.els.inspectorHost.querySelectorAll('[data-sim-opt]');
      const fb = document.getElementById('simOptionFeedback');
      optBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.simOpt);
          const res = this.submitCheckpointAnswer(h.id, chosen);
          if (res.ok) {
            fb.innerHTML = '<div class="feedback-panel correct"><strong>Correct!</strong> Checkpoint completed (+25 pts).</div>';
          } else {
            btn.classList.add('incorrect');
            fb.innerHTML = '<div class="feedback-panel incorrect"><strong>Not quite.</strong> Review the safety instruction above and choose the safer procedure.</div>';
          }
        });
      });
    }
  }

  renderCapabilityBadges(caps) {
    if (!this.els.capabilityBox) return;
    this.els.capabilityBox.innerHTML = `
      <div class="cap-item">
        <strong>Secure Context</strong>
        <span class="badge ${caps.isSecure ? 'badge-safe' : 'badge-danger'}">${caps.isSecure ? 'HTTPS / Localhost OK' : 'Not Secure (Camera/XR blocked)'}</span>
      </div>
      <div class="cap-item">
        <strong>3D WebGL Engine</strong>
        <span class="badge ${caps.hasWebGL ? 'badge-safe' : 'badge-danger'}">${caps.hasWebGL ? 'WebGL Ready' : 'Unavailable'}</span>
      </div>
      <div class="cap-item">
        <strong>WebXR Immersive AR</strong>
        <span class="badge ${caps.xrSupported ? 'badge-safe' : 'badge-amber'}">${caps.xrSupported ? 'Supported' : 'Fallback Active'}</span>
      </div>
      <div class="cap-item">
        <strong>Camera Preview API</strong>
        <span class="badge ${caps.hasCameraApi ? 'badge-info' : 'badge-danger'}">${caps.hasCameraApi ? 'Available (Optional)' : 'Unsupported'}</span>
      </div>
    `;
    if (this.els.xrBtn) {
      this.els.xrBtn.disabled = !caps.xrSupported;
      this.els.xrBtn.title = caps.xrDetail;
    }
    if (this.els.xrStatusText) {
      this.els.xrStatusText.textContent = caps.xrDetail;
    }
  }

  /**
   * Optional Camera Preview Overlay Fallback.
   * Requests camera permission ONLY when explicitly clicked by the learner.
   */
  async toggleCameraOverlay() {
    if (this.cameraOverlayActive) {
      this.stopCameraOverlay();
      return false;
    }

    if (!window.isSecureContext) {
      this.setSimStatus('Camera access requires HTTPS or http://localhost (VS Code Live Server / local HTTP server).', 'danger');
      return false;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.setSimStatus('Browser does not expose navigator.mediaDevices.getUserMedia.', 'danger');
      return false;
    }

    try {
      this.setSimStatus('Requesting camera permission for simulated overlay preview...', 'info');
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      this.cameraStream = stream;
      if (this.els.videoBg) {
        this.els.videoBg.srcObject = stream;
        await this.els.videoBg.play();
        this.els.videoBg.classList.add('active');
      }

      this.cameraOverlayActive = true;
      this.scene.background = null;
      this.scene.fog = null;
      if (this.els.overlayWarning) {
        this.els.overlayWarning.classList.add('visible');
      }
      if (this.els.camBtn) {
        this.els.camBtn.textContent = 'Stop Camera Overlay';
      }
      this.setSimStatus('Simulated Camera Overlay active (3D objects are NOT spatially anchored or detecting real hazards).', 'amber');
      return true;
    } catch (err) {
      let friendly = 'Unable to open camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        friendly = 'Camera permission was denied. You can continue using the standard interactive 3D simulator mode.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        friendly = 'No camera device found on this computer. Standard 3D simulator mode remains fully functional.';
      } else if (err.name === 'NotReadableError') {
        friendly = 'Camera is currently in use by another application.';
      }
      this.setSimStatus(friendly, 'danger');
      return false;
    }
  }

  stopCameraOverlay() {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(t => t.stop());
      this.cameraStream = null;
    }
    this.cameraOverlayActive = false;
    if (this.els.videoBg) {
      this.els.videoBg.srcObject = null;
      this.els.videoBg.classList.remove('active');
    }
    if (this.els.overlayWarning) {
      this.els.overlayWarning.classList.remove('visible');
    }
    if (this.els.camBtn) {
      this.els.camBtn.textContent = 'Enable Camera Overlay Fallback';
    }
    if (this.scene && !this.xrSession) {
      const cfg = SCENES_DATA[this.activeSceneKey];
      this.scene.background = new THREE.Color(cfg.background);
      this.scene.fog = new THREE.Fog(cfg.fogColor, 18, 46);
    }
  }

  /**
   * WebXR immersive-ar session startup with tabletop scaling & clean sessionend recovery.
   */
  async startWebXR() {
    if (!this.xrSupported || !navigator.xr) {
      this.setSimStatus('WebXR immersive-ar is not supported on this device/browser. Use 3D mode or Camera Overlay.', 'amber');
      return;
    }
    try {
      this.stopCameraOverlay();
      const sessionInit = {
        optionalFeatures: ['local-floor', 'hit-test', 'dom-overlay'],
        domOverlay: this.els.viewportWrap ? { root: this.els.viewportWrap } : undefined
      };
      const session = await navigator.xr.requestSession('immersive-ar', sessionInit);
      this.xrSession = session;
      this.scene.background = null;
      this.scene.fog = null;

      // Scale industrial scene down to tabletop proportion (~1:6) in front of user
      this.xrScaleGroup.scale.setScalar(0.16);
      this.xrScaleGroup.position.set(0, -0.35, -1.5);

      session.addEventListener('end', () => {
        this.xrSession = null;
        this.xrScaleGroup.scale.setScalar(1);
        this.xrScaleGroup.position.set(0, 0, 0);
        const cfg = SCENES_DATA[this.activeSceneKey];
        this.scene.background = new THREE.Color(cfg.background);
        this.scene.fog = new THREE.Fog(cfg.fogColor, 18, 46);
        this.setSimStatus('WebXR session ended; restored standard 3D view.', 'info');
      });

      await this.renderer.xr.setSession(session);
      this.setSimStatus('WebXR Immersive AR session active (tabletop educational model).', 'safe');
    } catch (err) {
      this.setSimStatus('WebXR session could not start: ' + err.message + '. Falling back to 3D mode.', 'danger');
    }
  }

  setSimStatus(msg, tone) {
    if (!this.els.statusBanner) return;
    this.els.statusBanner.className = `notice-box ${tone || ''}`;
    this.els.statusBanner.textContent = msg;
  }

  renderFrame() {
    if (!this.mounted || !this.renderer || !this.scene || !this.camera) return;

    const now = performance.now();
    // Subtle hover animation on uncompleted hazard markers
    for (const [id, entry] of this.hazardObjects.entries()) {
      if (!entry.done) {
        entry.beacon.rotation.y += 0.015;
        entry.beacon.position.y = 0.52 + Math.sin(now * 0.0025 + id.length) * 0.07;
      }
    }
    // Rotating spindle indicator in manufacturing scene
    for (const mesh of this.rotatingParts) {
      mesh.rotation.x += 0.09;
    }

    if (!this.xrSession) {
      this.controls.update();
      this.updateProjectedLabels();
    }

    this.renderer.render(this.scene, this.camera);
  }

  updateProjectedLabels() {
    if (!this.showLabels || !this.els.canvasHost) return;
    const width = this.els.canvasHost.clientWidth;
    const height = this.els.canvasHost.clientHeight;
    if (!width || !height) return;

    const vec = new THREE.Vector3();
    for (const [id, entry] of this.hazardObjects.entries()) {
      const pin = this.labelElements.get(id);
      if (!pin) continue;

      const p = entry.data.position;
      const off = entry.data.labelOffset || [0, 1, 0];
      vec.set(p[0] + off[0], p[1] + off[1], p[2] + off[2]);
      vec.project(this.camera);

      // Hide label if behind camera
      if (vec.z > 1) {
        pin.style.display = 'none';
        continue;
      }

      const x = (vec.x * 0.5 + 0.5) * width;
      const y = (-vec.y * 0.5 + 0.5) * height;
      pin.style.display = 'block';
      pin.style.left = `${Math.round(x)}px`;
      pin.style.top = `${Math.round(y)}px`;
    }
  }

  onResize() {
    if (!this.mounted || !this.els.canvasHost || !this.renderer || !this.camera) return;
    const w = this.els.canvasHost.clientWidth;
    const h = this.els.canvasHost.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}

window.FORGESAFE_SIMULATOR = new SafeSimulatorController();
window.FORGESAFE_SIM_SCENES = SCENES_DATA;
