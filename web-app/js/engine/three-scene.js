// =============================================================================
// BuildWise High-Fidelity 3D Virtual PC Assembly Simulation Engine (Three.js WebGL)
// Supports GLTF/GLB models & procedural PBR hardware with 10 interactive assembly steps
// =============================================================================

window.VirtualPCViewer = {
  container: null,
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  animationFrameId: null,
  raycaster: null,
  mouse: null,

  // Hardware Groups & Parts
  parts: {},
  stepGroups: [],
  chassisBaseGroup: null,
  animatedFans: [],
  rgbMeshes: [],
  lightTheme: 'emerald', // 'emerald', 'cyan', 'sunset', 'obsidian'
  pointLights: [],
  ambientLight: null,
  keyLight: null,
  rimLight: null,
  internalLight: null,

  explodedOffset: 0,
  isAutoRotating: false,
  isGlassInstalled: false,
  isSystemPoweredOn: false,
  currentStepIndex: 0,
  isAnimatingStep: false,
  glbLoaded: false,

  // High-Fidelity Camera Viewpoints for each of the 10 assembly steps (in world units)
  stepCameraTargets: [
    // Step 1: Motherboard
    { pos: { x: 6.8, y: 4.2, z: -5.0 }, look: { x: -0.5, y: 3.2, z: 0.0 } },
    // Step 2: CPU Socket
    { pos: { x: 3.5, y: 4.8, z: 0.8 }, look: { x: -1.1, y: 4.6, z: 0.4 } },
    // Step 3: RAM Slots
    { pos: { x: 3.4, y: 4.8, z: -0.6 }, look: { x: -1.1, y: 4.6, z: -0.4 } },
    // Step 4: CPU Cooler & Top Radiator
    { pos: { x: 5.6, y: 5.5, z: -2.8 }, look: { x: -0.6, y: 4.2, z: 0.0 } },
    // Step 5: M.2 NVMe SSD Slot
    { pos: { x: 3.2, y: 3.2, z: 0.6 }, look: { x: -1.1, y: 3.0, z: 0.4 } },
    // Step 6: GPU PCIe Slot
    { pos: { x: 5.2, y: 3.4, z: 0.6 }, look: { x: 0.0, y: 3.2, z: 0.6 } },
    // Step 7: Power Supply (PSU) Basement
    { pos: { x: 5.2, y: 0.2, z: 2.2 }, look: { x: 0.0, y: -0.6, z: 1.5 } },
    // Step 8: Cabinet Fans & Airflow Setup
    { pos: { x: 6.2, y: 3.6, z: -6.0 }, look: { x: 0.0, y: 3.0, z: -1.5 } },
    // Step 9: Cable Management & Routing
    { pos: { x: 4.8, y: 3.8, z: -1.2 }, look: { x: -0.6, y: 3.5, z: 0.0 } },
    // Step 10: Final Assembled PC & First Boot
    { pos: { x: 7.2, y: 4.2, z: -6.0 }, look: { x: 0.0, y: 2.5, z: 0.0 } }
  ],

  // Camera Presets
  presetViews: {
    default: { pos: { x: 7.2, y: 4.2, z: -6.0 }, look: { x: 0, y: 2.5, z: 0 } },
    inside: { pos: { x: 4.8, y: 3.8, z: 0.2 }, look: { x: -1.0, y: 3.5, z: 0.2 } },
    front: { pos: { x: 0.0, y: 3.2, z: -8.5 }, look: { x: 0, y: 2.6, z: 0 } },
    top: { pos: { x: 0.2, y: 11.5, z: -0.2 }, look: { x: 0, y: 2.5, z: 0 } },
    rear: { pos: { x: 0.0, y: 3.5, z: 8.5 }, look: { x: 0, y: 2.6, z: 0 } },
    side: { pos: { x: 7.8, y: 3.2, z: 0.0 }, look: { x: 0, y: 2.6, z: 0 } }
  },

  // Metadata Dictionary for 3D Component Inspection
  componentData: {
    motherboard: {
      name: "BuildWise Pro Gaming ATX Motherboard (Z790 / B650)",
      role: "Central nervous system routing power and high-speed PCIe 5.0 / DDR5 data traces between all components.",
      slot: "Chassis Motherboard Tray over 9 pre-installed brass standoffs.",
      tip: "Align I/O shield firmly with rear cutout before screwing into standoffs. Do not over-torque screws."
    },
    cpu: {
      name: "High-Performance Multi-Core Processor (AMD Ryzen / Intel Core)",
      role: "Central Processing Unit executing high-framerate gaming physics and multithreaded workflows.",
      slot: "LGA1700 / AM5 Zero-Insertion-Force (ZIF) Socket.",
      tip: "Match the golden triangle corner on the CPU precisely with the socket marker. Zero downward force required."
    },
    ram: {
      name: "Dual-Channel 32GB (2x16GB) DDR5 6000MHz RGB RAM",
      role: "High-speed volatile system memory operating in dual-channel mode.",
      slot: "DIMM Slots 2 & 4 (Channel A2 & B2 for optimal signal integrity).",
      tip: "Open side retaining latches first. Align notch with the keyed slot and press both ends until latches snap shut."
    },
    cooler: {
      name: "360mm All-In-One (AIO) ARGB Liquid Cooling Loop",
      role: "Thermal regulation keeping CPU junction temperatures under 70°C under full load.",
      slot: "Pump block mounted over CPU; 360mm radiator fastened to top chassis exhaust.",
      tip: "Apply a pea-sized dot of thermal paste or verify pre-applied paste film is removed before fastening in an X-pattern."
    },
    storage: {
      name: "2TB PCIe Gen4 x4 NVMe M.2 Solid State Drive (7400 MB/s)",
      role: "Ultra-fast direct-to-CPU storage drive for instantaneous OS boot and game load times.",
      slot: "Primary M.2 PCIe Gen4 Slot directly above PCIe x16 slot.",
      tip: "Insert into M.2 slot at a 30° upward angle until seated, press flat, and secure with standoff screw and heatsink."
    },
    gpu: {
      name: "GeForce RTX 4070 Ti Super 16GB Triple-Fan Graphics Card",
      role: "Dedicated graphics powerhouse delivering high FPS ray tracing and CUDA acceleration.",
      slot: "Primary PCIe 5.0 / 4.0 x16 Steel-Reinforced Expansion Slot.",
      tip: "Remove case slot covers 2 & 3. Push card into slot until PCIe retaining clip snaps, then fasten rear bracket screws."
    },
    psu: {
      name: "850W 80+ Gold Modular Low-Noise Power Supply Unit",
      role: "Supplies clean, regulated 12V, 5V and 3.3V power to all components with 90%+ energy efficiency.",
      slot: "Chassis lower basement power chamber with intake fan pointed downward.",
      tip: "Orient fan downward toward the bottom dust filter. Keep rocker power switch turned OFF during assembly."
    },
    fans: {
      name: "3x 120mm Front Intake + 1x 120mm Rear Exhaust PWM ARGB Fans",
      role: "Maintains positive internal air pressure, feeding cool ambient air and exhausting heat.",
      slot: "Front chassis bezel intake & rear I/O exhaust mount.",
      tip: "Air always flows in through the open blade side and exhausts through the motor bracket side."
    },
    cables: {
      name: "Custom Braided Sleeved Power Cable Harness with Cable Combs",
      role: "Delivers dedicated high-current power from PSU to motherboard, CPU, and graphics card.",
      slot: "24-Pin ATX Main Header, 8-Pin EPS CPU Header, and 12VHPWR / PCIe 8-Pin headers.",
      tip: "Route cables through rubber grommets behind motherboard tray to keep internal airflow unrestricted."
    },
    case: {
      name: "Panoramic Dual-Chamber Tempered Glass Gaming PC Chassis",
      role: "Structural housing providing acoustic damping, dust filtration, and showpiece visibility.",
      slot: "Full desktop footprint with dedicated PSU basement and modular radiator rails.",
      tip: "Handle tempered glass by edges and place on soft surfaces. Fasten thumb screws hand-tight only."
    }
  },

  init(containerElement) {
    if (!containerElement) return;
    this.container = containerElement;

    // Reset previous instance if re-initializing
    if (this.renderer && this.renderer.domElement) {
      this.renderer.domElement.remove();
      cancelAnimationFrame(this.animationFrameId);
    }

    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;

    // 1. Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080D18);
    this.scene.fog = new THREE.FogExp2(0x080D18, 0.024);

    // 2. Camera setup
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(7.2, 4.2, -6.0);

    // 3. WebGL Renderer with High-End Tone Mapping & Soft Shadows
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.container.appendChild(this.renderer.domElement);

    // 4. Orbit Controls
    if (window.THREE.OrbitControls) {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.maxDistance = 28;
      this.controls.minDistance = 2.5;
      this.controls.maxPolarAngle = Math.PI / 2 + 0.05;
      this.controls.target.set(0, 2.5, 0);
    }

    // 5. Lighting & Studio Environment
    this.setupLighting();
    this.setupStudioFloor();

    // 6. Raycasting setup for component inspection
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.setupRaycasting();

    // 7. Initialize 10 Step Groups & Load Hardware Meshes
    this.buildHardwareSystem();

    // 8. Event Listeners
    window.addEventListener('resize', () => this.onWindowResize());

    // 9. Start Animation Loop
    this.animate();

    // Initial View at Step 0
    this.setStep(0, false);
  },

  setupLighting() {
    this.pointLights = [];
    this.rgbMeshes = [];

    // Ambient soft studio fill
    this.ambientLight = new THREE.AmbientLight(0x2A374A, 2.5);
    this.scene.add(this.ambientLight);

    // Key directional studio spot with soft shadows
    this.keyLight = new THREE.DirectionalLight(0xFFFFFF, 3.2);
    this.keyLight.position.set(12, 16, -10);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.bias = -0.0004;
    this.scene.add(this.keyLight);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0xE2E8F0, 1.8);
    fillLight.position.set(-12, 12, 10);
    this.scene.add(fillLight);

    // Rim / Backlight for cyber high-tech edge definition
    this.rimLight = new THREE.DirectionalLight(0x10B981, 2.6);
    this.rimLight.position.set(10, 8, 12);
    this.scene.add(this.rimLight);

    // Internal Motherboard Chamber Accent Point Light
    this.internalLight = new THREE.PointLight(0x10B981, 2.4, 15);
    this.internalLight.position.set(1.0, 3.5, 0);
    this.scene.add(this.internalLight);
    this.pointLights.push(this.internalLight);
  },

  setupStudioFloor() {
    // Ground plane grid
    const gridHelper = new THREE.GridHelper(30, 30, 0x10B981, 0x1E293B);
    gridHelper.position.y = -2.1;
    gridHelper.material.opacity = 0.25;
    gridHelper.material.transparent = true;
    this.scene.add(gridHelper);

    // Circular Pedestal Platform
    const platformGeo = new THREE.CylinderGeometry(6.8, 7.2, 0.35, 64);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0x0B1220,
      roughness: 0.35,
      metalness: 0.85
    });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -2.25;
    platform.receiveShadow = true;
    this.scene.add(platform);

    // Glowing Neon Accent Ring around Pedestal
    const ringGeo = new THREE.RingGeometry(6.9, 7.05, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x10B981, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -2.07;
    this.scene.add(ringMesh);
    this.pedestalRing = ringMesh;
  },

  buildHardwareSystem() {
    this.rootPCGroup = new THREE.Group();
    // Scale root group so all meter-sized models become high-resolution desktop size (14x)
    this.rootPCGroup.scale.set(14.0, 14.0, 14.0);
    this.rootPCGroup.position.set(0, 0, 0);

    this.parts = {};
    this.stepGroups = [];
    this.animatedFans = [];
    this.rgbMeshes = [];

    // Initialize 10 distinct step groups inside rootPCGroup
    for (let i = 0; i < 10; i++) {
      const grp = new THREE.Group();
      grp.name = `step-group-${i}`;
      this.stepGroups.push(grp);
      this.rootPCGroup.add(grp);
    }

    this.chassisBaseGroup = new THREE.Group();
    this.chassisBaseGroup.name = "part-chassis-base";
    this.rootPCGroup.add(this.chassisBaseGroup);

    this.scene.add(this.rootPCGroup);

    // Load High-Fidelity GLB 3D PC Model
    this.loadGlbAsset();
  },

  loadGlbAsset() {
    if (!window.THREE.GLTFLoader) return;
    const loader = new THREE.GLTFLoader();

    loader.load(
      'assets/gaming_pc_build.glb',
      (gltf) => {
        console.log('[VirtualPCViewer] GLB 3D model loaded successfully!');
        this.glbLoaded = true;

        const gltfScene = gltf.scene;

        // Classification Map for all 112 GLB nodes into 10 Steps
        const STEP_MAP = {
          // Always visible chassis base
          Left_Side_Panel: { group: 'chassis', key: 'case' },
          Back_Panel: { group: 'chassis', key: 'case' },
          Bottom_Plate: { group: 'chassis', key: 'case' },
          Top_Plate: { group: 'chassis', key: 'case' },
          Top_Mesh: { group: 'chassis', key: 'case' },
          Front_Bezel_Bottom: { group: 'chassis', key: 'case' },
          Front_Bezel_Left: { group: 'chassis', key: 'case' },
          Front_Bezel_Right: { group: 'chassis', key: 'case' },
          Front_Bezel_Top: { group: 'chassis', key: 'case' },
          Power_Button: { group: 'chassis', key: 'case' },
          USB_Port_1: { group: 'chassis', key: 'case' },
          USB_Port_2: { group: 'chassis', key: 'case' },
          PSU_Shroud_Side: { group: 'chassis', key: 'case' },
          PSU_Shroud_Top: { group: 'chassis', key: 'case' },

          // Step 1 (Index 0): Motherboard
          Motherboard_PCB: { group: 0, key: 'motherboard' },
          VRM_Heatsink_Left: { group: 0, key: 'motherboard' },
          VRM_Heatsink_Top: { group: 0, key: 'motherboard' },
          Mobo_RGB_Line: { group: 0, key: 'motherboard', isRgb: true },
          PCIe_Slot_1: { group: 0, key: 'motherboard' },
          PCIe_Slot_2: { group: 0, key: 'motherboard' },
          RAM_Slot_0: { group: 0, key: 'motherboard' },
          RAM_Slot_1: { group: 0, key: 'motherboard' },
          RAM_Slot_2: { group: 0, key: 'motherboard' },
          RAM_Slot_3: { group: 0, key: 'motherboard' },

          // Step 2 (Index 1): CPU
          CPU_Socket_Base: { group: 1, key: 'cpu' },

          // Step 3 (Index 2): RAM
          RAM_Stick_1: { group: 2, key: 'ram' },
          RAM_Stick_3: { group: 2, key: 'ram' },
          RAM_RGB_1: { group: 2, key: 'ram', isRgb: true },
          RAM_RGB_3: { group: 2, key: 'ram', isRgb: true },

          // Step 4 (Index 3): CPU Cooler (AIO Loop)
          CPU_Pump_Block: { group: 3, key: 'cooler' },
          CPU_Pump_Center_Logo: { group: 3, key: 'cooler' },
          CPU_Pump_RGB_Ring: { group: 3, key: 'cooler', isRgb: true },
          AIO_Radiator: { group: 3, key: 'cooler' },
          AIO_Rad_Housing: { group: 3, key: 'cooler' },
          AIO_Rad_Fan_1: { group: 3, key: 'cooler', isFan: true },
          AIO_Rad_Fan_2: { group: 3, key: 'cooler', isFan: true },
          AIO_Tube_1_A: { group: 3, key: 'cooler' },
          AIO_Tube_1_B: { group: 3, key: 'cooler' },
          AIO_Tube_2_A: { group: 3, key: 'cooler' },
          AIO_Tube_2_B: { group: 3, key: 'cooler' },

          // Step 5 (Index 4): SSD
          M2_SSD_Heatsink: { group: 4, key: 'storage' },
          M2_SSD_GoldBadge: { group: 4, key: 'storage' },

          // Step 6 (Index 5): GPU
          GPU_Shroud: { group: 5, key: 'gpu' },
          GPU_Backplate: { group: 5, key: 'gpu' },
          GPU_Backplate_Accent: { group: 5, key: 'gpu' },
          GPU_Heatsink_Fins: { group: 5, key: 'gpu' },
          GPU_Heatpipe_1: { group: 5, key: 'gpu' },
          GPU_Heatpipe_2: { group: 5, key: 'gpu' },
          GPU_Fan_Blades_0: { group: 5, key: 'gpu', isFan: true },
          GPU_Fan_Blades_1: { group: 5, key: 'gpu', isFan: true },
          GPU_Fan_Blades_2: { group: 5, key: 'gpu', isFan: true },
          GPU_Fan_Hub_0: { group: 5, key: 'gpu' },
          GPU_Fan_Hub_1: { group: 5, key: 'gpu' },
          GPU_Fan_Hub_2: { group: 5, key: 'gpu' },
          GPU_Fan_Ring_0: { group: 5, key: 'gpu' },
          GPU_Fan_Ring_1: { group: 5, key: 'gpu' },
          GPU_Fan_Ring_2: { group: 5, key: 'gpu' },
          GPU_Side_RGB_Bar: { group: 5, key: 'gpu', isRgb: true },
          GPU_Side_Logo_Plate: { group: 5, key: 'gpu' },
          GPU_PCIe_Bracket: { group: 5, key: 'gpu' },
          GPU_Support_Arm: { group: 5, key: 'gpu' },
          GPU_Support_Pillar: { group: 5, key: 'gpu' },

          // Step 7 (Index 6): Power Supply Unit
          PSU_Shroud_RGB_Stripe: { group: 6, key: 'psu', isRgb: true },

          // Step 8 (Index 7): Cabinet Fans
          Front_Fan_Blades_0: { group: 7, key: 'fans', isFan: true },
          Front_Fan_Blades_1: { group: 7, key: 'fans', isFan: true },
          Front_Fan_Blades_2: { group: 7, key: 'fans', isFan: true },
          Front_Fan_Frame_0: { group: 7, key: 'fans' },
          Front_Fan_Frame_1: { group: 7, key: 'fans' },
          Front_Fan_Frame_2: { group: 7, key: 'fans' },
          Front_Fan_Hub_0: { group: 7, key: 'fans' },
          Front_Fan_Hub_1: { group: 7, key: 'fans' },
          Front_Fan_Hub_2: { group: 7, key: 'fans' },
          Front_Fan_RGB_Ring_0: { group: 7, key: 'fans', isRgb: true },
          Front_Fan_RGB_Ring_1: { group: 7, key: 'fans', isRgb: true },
          Front_Fan_RGB_Ring_2: { group: 7, key: 'fans', isRgb: true },
          Rear_Fan_Blades: { group: 7, key: 'fans', isFan: true },
          Rear_Fan_Frame: { group: 7, key: 'fans' },
          Rear_Fan_Hub: { group: 7, key: 'fans' },
          Rear_Fan_RGB_Ring: { group: 7, key: 'fans', isRgb: true },

          // Step 9 (Index 8): Cables
          ATX_24Pin_Wire_0: { group: 8, key: 'cables' },
          ATX_24Pin_Wire_1: { group: 8, key: 'cables' },
          ATX_24Pin_Wire_2: { group: 8, key: 'cables' },
          ATX_24Pin_Wire_3: { group: 8, key: 'cables' },
          ATX_Cable_Comb: { group: 8, key: 'cables' },
          GPU_Power_Cable_1: { group: 8, key: 'cables' },
          GPU_Power_Cable_2: { group: 8, key: 'cables' },
          GPU_Cable_Comb: { group: 8, key: 'cables' },

          // Step 10 (Index 9): Glass Panels & Case Completion
          Tempered_Glass_Side_Panel: { group: 9, key: 'case', isGlass: true },
          Front_Glass_Panel: { group: 9, key: 'case', isGlass: true },
          Top_RGB_LED_Strip: { group: 9, key: 'case', isRgb: true }
        };

        const children = [...gltfScene.children];
        children.forEach((child) => {
          let mapping = STEP_MAP[child.name];
          if (!mapping) {
            if (child.name.startsWith('Front_Vent_Fin_') || child.name.startsWith('Foot_') || child.name.startsWith('FootRing_')) {
              mapping = { group: 'chassis', key: 'case' };
            } else if (child.name.startsWith('Glass_Thumbscrew_')) {
              mapping = { group: 9, key: 'case' };
            } else {
              mapping = { group: 'chassis', key: 'case' };
            }
          }

          child.userData.key = mapping.key;
          child.userData.stepGroupIndex = mapping.group;

          // Material Enhancement
          if (child.material) {
            child.castShadow = true;
            child.receiveShadow = true;

            if (mapping.isGlass) {
              child.material.transparent = true;
              child.material.opacity = 0.28;
              child.material.roughness = 0.08;
              child.material.metalness = 0.15;
            } else if (mapping.isRgb) {
              child.material.emissive = new THREE.Color(0x10B981);
              child.material.emissiveIntensity = 1.6;
              this.rgbMeshes.push(child);
            }
          }

          if (mapping.isFan) {
            this.animatedFans.push(child);
          }

          // Reparent to targeted step group (already inside rootPCGroup)
          if (mapping.group === 'chassis') {
            this.chassisBaseGroup.add(child);
          } else if (typeof mapping.group === 'number' && this.stepGroups[mapping.group]) {
            this.stepGroups[mapping.group].add(child);
          }
        });

        // Also inject a dedicated High-Precision CPU Chip model in Step 2 (Index 1) for crystal clear socket view
        const cpuChipGeo = new THREE.BoxGeometry(0.045, 0.006, 0.045);
        const cpuChipMat = new THREE.MeshStandardMaterial({
          color: 0xE2E8F0,
          roughness: 0.18,
          metalness: 0.95
        });
        const cpuChip = new THREE.Mesh(cpuChipGeo, cpuChipMat);
        cpuChip.position.set(-0.08, 0.325, 0.03);
        cpuChip.castShadow = true;
        cpuChip.userData = { key: 'cpu' };
        this.stepGroups[1].add(cpuChip);

        // Gold contact heatspreader label
        const cpuHeatSpreader = new THREE.Mesh(
          new THREE.BoxGeometry(0.036, 0.002, 0.036),
          new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.2, metalness: 0.9 })
        );
        cpuHeatSpreader.position.set(-0.08, 0.329, 0.03);
        cpuHeatSpreader.userData = { key: 'cpu' };
        this.stepGroups[1].add(cpuHeatSpreader);

        // Reapply current step state
        this.setStep(this.currentStepIndex, false);
      },
      undefined,
      (err) => {
        console.error('[VirtualPCViewer] GLB loading failed:', err);
      }
    );
  },

  // ---------------------------------------------------------------------------
  // INTERACTIVE RAYCASTING FOR 3D COMPONENT INSPECTION
  // ---------------------------------------------------------------------------
  setupRaycasting() {
    if (!this.renderer || !this.renderer.domElement) return;

    this.renderer.domElement.addEventListener('click', (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.rootPCGroup.children, true);

      if (intersects.length > 0) {
        let hit = intersects[0].object;
        let identifiedKey = null;

        let curr = hit;
        while (curr && curr !== this.rootPCGroup) {
          if (curr.userData && curr.userData.key) {
            identifiedKey = curr.userData.key;
            break;
          }
          curr = curr.parent;
        }

        if (identifiedKey && this.componentData[identifiedKey]) {
          this.triggerComponentInspection(identifiedKey, hit);
        }
      }
    });

    // Pointer hover effect
    this.renderer.domElement.addEventListener('mousemove', (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.rootPCGroup.children, true);
      this.renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
    });
  },

  triggerComponentInspection(key, mesh) {
    const data = this.componentData[key];
    if (!data) return;

    // Flash emissive accent on clicked mesh if possible
    if (mesh && mesh.material && mesh.material.emissive) {
      const origColor = mesh.material.emissive.getHex();
      mesh.material.emissive.setHex(0x10B981);
      setTimeout(() => {
        mesh.material.emissive.setHex(origColor);
      }, 450);
    }

    if (window.DesktopDashboard && typeof window.DesktopDashboard.showComponentInspector === 'function') {
      window.DesktopDashboard.showComponentInspector(data);
    }
  },

  // ---------------------------------------------------------------------------
  // STEP VISIBILITY & CUMULATIVE ASSEMBLY STATE
  // ---------------------------------------------------------------------------
  setStep(stepIndex, animateCamera = true) {
    if (stepIndex < 0 || stepIndex > 9) return;
    this.currentStepIndex = stepIndex;

    // Strict cumulative visibility:
    // Steps <= stepIndex are VISIBLE
    // Steps > stepIndex are HIDDEN
    this.stepGroups.forEach((group, idx) => {
      if (group) {
        group.visible = idx <= stepIndex;
      }
    });

    // Step 10 (Index 9) powers on full system
    this.isSystemPoweredOn = (stepIndex === 9);
    this.isGlassInstalled = (stepIndex === 9);

    // Camera Positioning
    const target = this.stepCameraTargets[stepIndex] || this.stepCameraTargets[0];
    if (animateCamera) {
      this.tweenCamera(target.pos, target.look, 850);
    } else {
      this.camera.position.set(target.pos.x, target.pos.y, target.pos.z);
      if (this.controls) {
        this.controls.target.set(target.look.x, target.look.y, target.look.z);
        this.controls.update();
      }
    }

    // Automatically trigger step animation
    this.playStepAssemblyAnimation(stepIndex);
  },

  // ---------------------------------------------------------------------------
  // INTERACTIVE STEP INSTALLATION ANIMATIONS
  // ---------------------------------------------------------------------------
  playStepAssemblyAnimation(stepIndex, onComplete) {
    const targetGroup = this.stepGroups[stepIndex];
    if (!targetGroup) {
      if (onComplete) onComplete();
      return;
    }

    this.isAnimatingStep = true;
    const origPos = targetGroup.position.clone();

    // Define staging offsets in local group coordinates (scaled by 14x inside rootPCGroup)
    let offsetX = 0;
    let offsetY = 0;
    let offsetZ = 0;

    switch (stepIndex) {
      case 0: // Motherboard: slides from outside X into tray
        offsetX = 0.22; offsetY = 0.08; offsetZ = 0;
        break;
      case 1: // CPU: hovers directly above socket and drops in
        offsetX = 0; offsetY = 0.16; offsetZ = 0;
        break;
      case 2: // RAM: dual sticks slide straight down into slots
        offsetX = 0; offsetY = 0.18; offsetZ = 0;
        break;
      case 3: // Cooler: pump glides onto CPU, radiator to top
        offsetX = 0.18; offsetY = 0.14; offsetZ = 0;
        break;
      case 4: // SSD: enters at angle and flattens
        offsetX = 0.12; offsetY = 0.06; offsetZ = 0;
        break;
      case 5: // GPU: massive triple-fan card glides into PCIe slot
        offsetX = 0.28; offsetY = 0.04; offsetZ = 0;
        break;
      case 6: // PSU: slides from rear basement
        offsetX = 0; offsetY = 0; offsetZ = 0.25;
        break;
      case 7: // Fans: front fans slide from front, rear from back
        offsetX = 0; offsetY = 0; offsetZ = -0.25;
        break;
      case 8: // Cables: braided harness snakes into headers
        offsetX = 0.16; offsetY = 0.05; offsetZ = 0;
        break;
      case 9: // Glass Panel: slides over chassis and locks
        offsetX = 0.22; offsetY = 0; offsetZ = 0;
        break;
    }

    // Position part at staging location
    targetGroup.position.set(origPos.x + offsetX, origPos.y + offsetY, origPos.z + offsetZ);

    const startTime = performance.now();
    const duration = 1000;

    const animateEntry = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      const ease = 1 - Math.pow(1 - progress, 3); // Smooth cubic ease-out

      targetGroup.position.x = (origPos.x + offsetX) - (offsetX * ease);
      targetGroup.position.y = (origPos.y + offsetY) - (offsetY * ease);
      targetGroup.position.z = (origPos.z + offsetZ) - (offsetZ * ease);

      if (progress < 1.0) {
        requestAnimationFrame(animateEntry);
      } else {
        targetGroup.position.copy(origPos);
        this.isAnimatingStep = false;

        // Play mechanical latch sound if enabled
        if (window.SoundFX && typeof window.SoundFX.playMechanicalLock === 'function') {
          window.SoundFX.playMechanicalLock();
        }
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animateEntry);
  },

  resetStep(stepIndex) {
    this.playStepAssemblyAnimation(stepIndex);
  },

  // ---------------------------------------------------------------------------
  // CAMERA PRESETS & TWEENING
  // ---------------------------------------------------------------------------
  setView(presetName) {
    const view = this.presetViews[presetName] || this.presetViews.default;
    this.tweenCamera(view.pos, view.look, 700);
  },

  resetCamera() {
    this.setView('default');
  },

  tweenCamera(targetPos, targetLook, duration = 750) {
    const startPos = { ...this.camera.position };
    const startLook = this.controls ? { ...this.controls.target } : { x: 0, y: 2.5, z: 0 };
    const startTime = performance.now();

    const updateTween = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.x = startPos.x + (targetPos.x - startPos.x) * ease;
      this.camera.position.y = startPos.y + (targetPos.y - startPos.y) * ease;
      this.camera.position.z = startPos.z + (targetPos.z - startPos.z) * ease;

      if (this.controls) {
        this.controls.target.x = startLook.x + (targetLook.x - startLook.x) * ease;
        this.controls.target.y = startLook.y + (targetLook.y - startLook.y) * ease;
        this.controls.target.z = startLook.z + (targetLook.z - startLook.z) * ease;
        this.controls.update();
      }

      if (progress < 1.0) {
        requestAnimationFrame(updateTween);
      }
    };

    requestAnimationFrame(updateTween);
  },

  // ---------------------------------------------------------------------------
  // LIGHTING THEMES & EXPLODED VIEW
  // ---------------------------------------------------------------------------
  setLightingTheme(themeName) {
    this.lightTheme = themeName;
    let mainColor = 0x10B981; // BuildWise Emerald default

    if (themeName === 'cyan') {
      mainColor = 0x00F0FF;
    } else if (themeName === 'sunset') {
      mainColor = 0xF59E0B;
    } else if (themeName === 'obsidian') {
      mainColor = 0x94A3B8;
    }

    if (this.rimLight) this.rimLight.color.setHex(mainColor);
    if (this.internalLight) this.internalLight.color.setHex(mainColor);
    if (this.pedestalRing && this.pedestalRing.material) {
      this.pedestalRing.material.color.setHex(mainColor);
    }

    this.rgbMeshes.forEach(mesh => {
      if (mesh.material) {
        mesh.material.color.setHex(mainColor);
        if (mesh.material.emissive) mesh.material.emissive.setHex(mainColor);
      }
    });
  },

  setExplodedView(percentage) {
    const factor = (percentage / 100) * 0.22;
    this.explodedOffset = factor;

    // Explode components along their respective axes
    if (this.stepGroups[0]) this.stepGroups[0].position.x = -factor * 0.8; // Motherboard back
    if (this.stepGroups[1]) this.stepGroups[1].position.y = factor * 1.5;  // CPU up
    if (this.stepGroups[2]) this.stepGroups[2].position.y = factor * 1.8;  // RAM up
    if (this.stepGroups[3]) this.stepGroups[3].position.y = factor * 2.2;  // Cooler top
    if (this.stepGroups[4]) this.stepGroups[4].position.x = factor * 1.0;  // SSD out
    if (this.stepGroups[5]) this.stepGroups[5].position.x = factor * 2.5;  // GPU out
    if (this.stepGroups[6]) this.stepGroups[6].position.z = factor * 1.5;  // PSU rear
    if (this.stepGroups[7]) this.stepGroups[7].position.z = -factor * 2.0; // Fans front
    if (this.stepGroups[8]) this.stepGroups[8].position.x = factor * 1.8;  // Cables out
    if (this.stepGroups[9]) this.stepGroups[9].position.x = factor * 3.0;  // Glass side panel
  },

  toggleAutoRotate() {
    this.isAutoRotating = !this.isAutoRotating;
    if (this.controls) {
      this.controls.autoRotate = this.isAutoRotating;
      this.controls.autoRotateSpeed = 1.8;
    }
    return this.isAutoRotating;
  },

  onWindowResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  },

  animate() {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    if (this.controls) this.controls.update();

    // Fan spinning animation
    // When powered on (Step 10): full speed; otherwise gentle demonstration speed
    const fanSpeed = this.isSystemPoweredOn ? 0.15 : 0.05;
    this.animatedFans.forEach(fan => {
      fan.rotation.y += fanSpeed;
    });

    // ARGB subtle breathing pulse
    const time = performance.now() * 0.003;
    this.rgbMeshes.forEach(mesh => {
      if (mesh.material && mesh.material.emissive) {
        const basePulse = this.isSystemPoweredOn ? 1.4 : 0.8;
        mesh.material.emissiveIntensity = basePulse + Math.sin(time) * 0.35;
      }
    });

    this.renderer.render(this.scene, this.camera);
  }
};
