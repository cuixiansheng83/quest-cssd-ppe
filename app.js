import * as THREE from "three";

const canvas = document.querySelector("#scene");
const vrButton = document.querySelector("#vrButton");
const toast = document.querySelector("#toast");
const modeLabel = document.querySelector("#modeLabel");
const stepLabel = document.querySelector("#stepLabel");
const scoreLabel = document.querySelector("#scoreLabel");
const checklistTitle = document.querySelector("#checklistTitle");
const checklistItems = document.querySelector("#checklistItems");
const modeButtons = [...document.querySelectorAll(".mode")];

const colors = {
  ink: "#1d2420",
  muted: "#66736d",
  paper: "#f6f8f5",
  teal: "#008c80",
  coral: "#c94c61",
  gold: "#d89a26",
  leaf: "#5f8f3b",
  warn: "#b43d35",
  clean: "#e9f6f3",
  shield: "#d7f2ff",
  gown: "#73b9d5",
  glove: "#fff7ef",
};

const gearKeys = ["cap", "mask", "gown", "shield", "gloves", "shoes"];

const itemLabels = {
  hand: "手卫生",
  cap: "圆帽",
  mask: "医用外科口罩",
  gown: "隔离衣",
  shield: "防护面屏",
  gloves: "防护手套",
  shoes: "专用鞋",
  check: "安全检查",
  waste: "污染物处置",
};

const wearSteps = [
  {
    item: "hand",
    title: "手卫生",
    note: "七步洗手法或速干手消毒剂，手部干燥后再接触PPE。",
  },
  {
    item: "shoes",
    gear: "shoes",
    title: "更换专用鞋",
    note: "进入工作区前完成更鞋，鞋面干燥、无破损、防滑。",
  },
  {
    item: "cap",
    gear: "cap",
    title: "佩戴圆帽",
    note: "头发和耳旁碎发全部收入帽内，帽缘贴合但不压迫。",
  },
  {
    item: "mask",
    gear: "mask",
    title: "佩戴医用外科口罩",
    note: "遮盖口、鼻、下颌，压紧鼻夹，检查两侧贴合。",
  },
  {
    item: "gown",
    gear: "gown",
    title: "穿隔离衣",
    note: "污染面向外，系紧领口与腰带，袖口完整覆盖手腕。",
  },
  {
    item: "shield",
    gear: "shield",
    title: "佩戴防护面屏",
    note: "面屏覆盖眼、鼻、口区域，避免压出口罩缝隙。",
  },
  {
    item: "gloves",
    gear: "gloves",
    title: "戴防护手套",
    note: "手套覆盖隔离衣袖口，动作完成后避免触碰面部。",
  },
  {
    item: "check",
    title: "安全检查",
    note: "同伴互查皮肤裸露、口罩贴合、手套袖口和面屏位置。",
  },
];

const removeSteps = [
  {
    item: "gloves",
    gear: "gloves",
    title: "脱防护手套",
    note: "避免外表面接触皮肤，脱下后立即投入医疗废物容器。",
  },
  {
    item: "hand",
    title: "手卫生",
    note: "每次接触污染面后立即手卫生，手部干燥后继续。",
  },
  {
    item: "shield",
    gear: "shield",
    title: "摘防护面屏",
    note: "从后方或侧方取下，手不触碰面屏前部污染面。",
  },
  {
    item: "gown",
    gear: "gown",
    title: "脱隔离衣",
    note: "由内向外卷脱，污染面包裹在内，投入指定容器。",
  },
  {
    item: "hand",
    title: "手卫生",
    note: "脱隔离衣后再次手卫生，降低二次污染风险。",
  },
  {
    item: "mask",
    gear: "mask",
    title: "摘医用外科口罩",
    note: "先解下方系带再解上方系带，不触碰口罩外侧。",
  },
  {
    item: "cap",
    gear: "cap",
    title: "摘圆帽并更鞋",
    note: "从后向前取下圆帽，离开工作区按流程更换鞋。",
  },
  {
    item: "hand",
    title: "最终手卫生",
    note: "流程结束后洗手或手消毒，记录异常暴露事件。",
  },
];

const modes = {
  wear: {
    label: "穿戴训练",
    checklist: "穿戴流程",
    sequence: wearSteps,
    exam: false,
    startEquipped: false,
  },
  remove: {
    label: "脱卸训练",
    checklist: "脱卸流程",
    sequence: removeSteps,
    exam: false,
    startEquipped: true,
  },
  examWear: {
    label: "穿戴考核",
    checklist: "穿戴考核",
    sequence: wearSteps,
    exam: true,
    startEquipped: false,
  },
  examRemove: {
    label: "脱卸考核",
    checklist: "脱卸考核",
    sequence: removeSteps,
    exam: true,
    startEquipped: true,
  },
};

const state = {
  mode: "wear",
  stepIndex: 0,
  correct: 0,
  errors: 0,
  completed: [],
  wrongIndexes: new Set(),
  message: "请按正确顺序选择下一项。",
};

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.xr.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(colors.paper);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 1.55, 4.2);

const cameraRig = new THREE.Group();
cameraRig.add(camera);
scene.add(cameraRig);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tempMatrix = new THREE.Matrix4();
const interactive = [];
const itemButtonMeshes = new Map();
const gearMeshes = new Map();

let nurseGroup;
let progressPanel;
let feedbackPanel;
let promptPanel;
let activeToastTimer;

init();

function init() {
  addLighting();
  addEnvironment();
  nurseGroup = createNurse();
  scene.add(nurseGroup);
  addCoursePanels();
  addItemButtons();
  addControllers();
  bindDomControls();
  setupVrButton();
  resetMode("wear");
  renderer.setAnimationLoop(render);
}

function addLighting() {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc7d3cb, 2.7));

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(2.8, 5.4, 3.2);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xf7fff9, 0.9);
  fill.position.set(-3.2, 2.6, 2.4);
  scene.add(fill);
}

function addEnvironment() {
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4.5, 96),
    new THREE.MeshStandardMaterial({ color: 0xf2f6ef, roughness: 0.92 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.35, 1.42, 96),
    new THREE.MeshBasicMaterial({ color: colors.teal, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.012;
  scene.add(ring);

  const exitLine = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 0.035),
    new THREE.MeshBasicMaterial({ color: colors.coral, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
  );
  exitLine.rotation.x = -Math.PI / 2;
  exitLine.position.set(0, 0.018, 1.8);
  scene.add(exitLine);

  const zoneLabel = makePlaneFromTexture(
    makeLabelTexture({
      title: "清洁区 / 污染区分界",
      lines: ["穿戴完成后再跨线进入；脱卸时按出口流程逐项处理。"],
      accent: colors.coral,
      width: 1024,
      height: 256,
    }),
    1.9,
    0.48
  );
  zoneLabel.position.set(0, 0.14, 2.05);
  zoneLabel.rotation.x = -0.55;
  scene.add(zoneLabel);
}

function addCoursePanels() {
  const textureLoader = new THREE.TextureLoader();
  const coverTexture = textureLoader.load(
    "./assets/ppe-cover.png",
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    },
    undefined,
    () => {
      showToast("封面图片未加载，训练流程仍可继续。");
    }
  );
  coverTexture.colorSpace = THREE.SRGBColorSpace;

  const cover = new THREE.Mesh(
    new THREE.PlaneGeometry(3.7, 2.08),
    new THREE.MeshBasicMaterial({ map: coverTexture, side: THREE.DoubleSide })
  );
  cover.position.set(0, 2.15, -1.74);
  scene.add(cover);

  progressPanel = makePlaneFromTexture(makeProgressTexture(), 1.8, 1.45);
  progressPanel.position.set(-2.35, 1.45, -0.28);
  progressPanel.rotation.y = 0.35;
  scene.add(progressPanel);

  feedbackPanel = makePlaneFromTexture(makeFeedbackTexture(), 1.85, 1.25);
  feedbackPanel.position.set(2.35, 1.42, -0.25);
  feedbackPanel.rotation.y = -0.35;
  scene.add(feedbackPanel);

  promptPanel = makePlaneFromTexture(
    makeLabelTexture({
      title: "选择下一步",
      lines: ["Quest 控制器射线对准下方项目并按扳机键。", "电脑预览时可用鼠标点击项目。"],
      accent: colors.teal,
      width: 1024,
      height: 420,
    }),
    1.55,
    0.64
  );
  promptPanel.position.set(0, 1.08, 1.33);
  scene.add(promptPanel);
}

function addItemButtons() {
  const items = ["hand", "cap", "mask", "gown", "shield", "gloves", "shoes", "check"];
  const accents = [colors.leaf, colors.teal, colors.coral, "#6f4a83", colors.teal, colors.coral, colors.gold, colors.ink];
  const positions = [
    [-2.05, 0.75, 1.24],
    [-0.7, 0.75, 1.24],
    [0.7, 0.75, 1.24],
    [2.05, 0.75, 1.24],
    [-2.05, 0.38, 1.32],
    [-0.7, 0.38, 1.32],
    [0.7, 0.38, 1.32],
    [2.05, 0.38, 1.32],
  ];

  items.forEach((item, index) => {
    const button = create3dButton(itemLabels[item], item, accents[index]);
    button.position.set(...positions[index]);
    scene.add(button);
  });
}

function createNurse() {
  const group = new THREE.Group();
  group.position.set(0, 0, 0.15);

  const scrubMaterial = new THREE.MeshStandardMaterial({ color: 0x87c8dd, roughness: 0.78 });
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xf0cfb7, roughness: 0.82 });
  const soleMaterial = new THREE.MeshStandardMaterial({ color: 0xdfe5df, roughness: 0.85 });
  const whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xfffbf4, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.43, 1.08, 32), scrubMaterial);
  body.position.y = 1.05;
  group.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.13, 20), skinMaterial);
  neck.position.y = 1.64;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 24), skinMaterial);
  head.position.y = 1.84;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x24322d, roughness: 0.7 }));
  hair.scale.y = 0.72;
  hair.position.y = 1.9;
  group.add(hair);

  const leftArm = makeLimb(0.055, 0.73, scrubMaterial);
  leftArm.position.set(-0.42, 1.2, 0.04);
  leftArm.rotation.z = -0.68;
  group.add(leftArm);

  const rightArm = makeLimb(0.055, 0.73, scrubMaterial);
  rightArm.position.set(0.42, 1.2, 0.04);
  rightArm.rotation.z = 0.68;
  group.add(rightArm);

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), skinMaterial);
  leftHand.position.set(-0.65, 0.96, 0.08);
  group.add(leftHand);

  const rightHand = leftHand.clone();
  rightHand.position.x = 0.65;
  group.add(rightHand);

  const leftLeg = makeLimb(0.075, 0.72, scrubMaterial);
  leftLeg.position.set(-0.14, 0.43, 0);
  group.add(leftLeg);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.14;
  group.add(rightLeg);

  const leftShoeBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.34), soleMaterial);
  leftShoeBase.position.set(-0.14, 0.08, 0.06);
  group.add(leftShoeBase);

  const rightShoeBase = leftShoeBase.clone();
  rightShoeBase.position.x = 0.14;
  group.add(rightShoeBase);

  addGear(group);
  return group;
}

function addGear(group) {
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.245, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x18a7bd, roughness: 0.55 })
  );
  cap.scale.y = 0.62;
  cap.position.y = 2.02;
  group.add(cap);
  gearMeshes.set("cap", [cap]);

  const mask = new THREE.Mesh(
    new THREE.PlaneGeometry(0.33, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xcfeff4, roughness: 0.62, side: THREE.DoubleSide })
  );
  mask.position.set(0, 1.8, 0.218);
  group.add(mask);
  gearMeshes.set("mask", [mask]);

  const gown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.48, 1.18, 36),
    new THREE.MeshStandardMaterial({ color: 0x4aa7cf, roughness: 0.52, transparent: true, opacity: 0.82 })
  );
  gown.position.y = 1.02;
  group.add(gown);
  gearMeshes.set("gown", [gown]);

  const shield = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.54),
    new THREE.MeshPhysicalMaterial({
      color: 0xd9f5ff,
      transparent: true,
      opacity: 0.36,
      roughness: 0.12,
      transmission: 0.18,
      side: THREE.DoubleSide,
    })
  );
  shield.position.set(0, 1.82, 0.285);
  group.add(shield);

  const shieldBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.055, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1995a8, roughness: 0.48 })
  );
  shieldBand.position.set(0, 2.1, 0.265);
  group.add(shieldBand);
  gearMeshes.set("shield", [shield, shieldBand]);

  const gloveMaterial = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.65 });
  const leftGlove = new THREE.Mesh(new THREE.SphereGeometry(0.087, 24, 18), gloveMaterial);
  leftGlove.position.set(-0.65, 0.96, 0.08);
  group.add(leftGlove);
  const rightGlove = leftGlove.clone();
  rightGlove.position.x = 0.65;
  group.add(rightGlove);
  gearMeshes.set("gloves", [leftGlove, rightGlove]);

  const shoeMaterial = new THREE.MeshStandardMaterial({ color: 0xe7a33e, roughness: 0.75 });
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.36), shoeMaterial);
  leftShoe.position.set(-0.14, 0.1, 0.08);
  group.add(leftShoe);
  const rightShoe = leftShoe.clone();
  rightShoe.position.x = 0.14;
  group.add(rightShoe);
  gearMeshes.set("shoes", [leftShoe, rightShoe]);
}

function makeLimb(radius, length, material) {
  return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.92, length, 18), material);
}

function create3dButton(label, item, accent) {
  const group = new THREE.Group();
  const mesh = makePlaneFromTexture(
    makeButtonTexture(label, accent),
    1.08,
    0.28
  );
  mesh.userData.action = { type: "item", item };
  mesh.userData.defaultScale = mesh.scale.clone();
  mesh.userData.accent = accent;
  group.add(mesh);
  interactive.push(mesh);
  itemButtonMeshes.set(item, mesh);
  return group;
}

function addControllers() {
  const controllers = [renderer.xr.getController(0), renderer.xr.getController(1)];
  controllers.forEach((controller) => {
    controller.addEventListener("selectstart", () => handleControllerSelect(controller));
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
      new THREE.LineBasicMaterial({ color: 0x008c80, transparent: true, opacity: 0.75 })
    );
    line.name = "ray";
    line.scale.z = 4;
    controller.add(line);
    scene.add(controller);
  });
}

function bindDomControls() {
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode;
      if (mode === "reset") {
        resetMode(state.mode);
        showToast("已重置当前流程。");
        return;
      }
      resetMode(mode);
    });
  });

  canvas.addEventListener("pointerdown", (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = findInteractiveHit(raycaster);
    if (hit) performAction(hit.object.userData.action);
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

async function setupVrButton() {
  if (!("xr" in navigator)) {
    vrButton.textContent = "浏览器不支持VR";
    vrButton.disabled = true;
    return;
  }

  const supported = await navigator.xr.isSessionSupported("immersive-vr");
  if (!supported) {
    vrButton.textContent = "当前设备无VR入口";
    vrButton.disabled = true;
    return;
  }

  vrButton.addEventListener("click", async () => {
    const currentSession = renderer.xr.getSession();
    if (currentSession) {
      await currentSession.end();
      return;
    }

    const session = await navigator.xr.requestSession("immersive-vr", {
      optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"],
    });
    session.addEventListener("end", () => {
      vrButton.textContent = "进入 Quest VR";
    });
    await renderer.xr.setSession(session);
    vrButton.textContent = "退出 VR";
  });
}

function resetMode(modeName) {
  const next = modes[modeName] ? modeName : "wear";
  state.mode = next;
  state.stepIndex = 0;
  state.correct = 0;
  state.errors = 0;
  state.completed = [];
  state.wrongIndexes = new Set();
  state.message = modes[next].exam ? "考核开始：按正确顺序独立完成。" : "请按正确顺序选择下一项。";

  setAllGear(modes[next].startEquipped);
  updateModeButtons();
  updateAllText();
  showToast(`${modes[next].label}已开始。`);
}

function updateModeButtons() {
  modeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === state.mode);
  });
}

function performAction(action) {
  if (!action || action.type !== "item") return;
  const mode = modes[state.mode];
  const expected = mode.sequence[state.stepIndex];

  if (!expected) {
    state.message = "流程已完成，可重置或切换模式。";
    updateAllText();
    showToast(state.message);
    return;
  }

  if (action.item === expected.item) {
    applyStep(expected, mode);
    state.completed.push(state.stepIndex);
    state.stepIndex += 1;
    state.correct += 1;

    if (state.stepIndex >= mode.sequence.length) {
      state.message = mode.exam
        ? `考核完成：正确 ${state.correct} 项，错误 ${state.errors} 次。`
        : "流程完成：请保持污染区与清洁区分区意识。";
      showToast(state.message);
    } else {
      const next = mode.sequence[state.stepIndex];
      state.message = mode.exam ? "继续下一项。" : `正确。下一步：${next.title}。`;
      showToast(state.message);
    }
  } else {
    state.errors += 1;
    state.wrongIndexes.add(state.stepIndex);
    state.message = mode.exam
      ? "顺序错误，已记录。请重新选择当前步骤。"
      : `顺序不对。当前应选择：${expected.title}。`;
    showToast(state.message);
  }

  updateAllText();
}

function applyStep(step, mode) {
  if (!step.gear) return;
  const visible = !mode.startEquipped;
  setGear(step.gear, visible);
}

function setAllGear(visible) {
  gearKeys.forEach((key) => setGear(key, visible));
}

function setGear(key, visible) {
  const meshes = gearMeshes.get(key) ?? [];
  meshes.forEach((mesh) => {
    mesh.visible = visible;
  });
}

function updateAllText() {
  const mode = modes[state.mode];
  const step = mode.sequence[state.stepIndex];
  const score = `${state.correct} / ${mode.sequence.length}`;
  const errorText = state.errors > 0 ? `，错误 ${state.errors}` : "";

  modeLabel.textContent = mode.label;
  stepLabel.textContent = step ? `当前步骤：${step.title}` : "流程完成";
  scoreLabel.textContent = `正确 ${score}${errorText}`;
  checklistTitle.textContent = mode.checklist;

  renderChecklist(mode);
  updateTexture(progressPanel, makeProgressTexture());
  updateTexture(feedbackPanel, makeFeedbackTexture());
  updateTexture(promptPanel, makePromptTexture());
  updateButtonHighlights(mode);
}

function renderChecklist(mode) {
  checklistItems.innerHTML = "";
  mode.sequence.forEach((step, index) => {
    const li = document.createElement("li");
    const number = document.createElement("b");
    const text = document.createElement("span");
    number.textContent = String(index + 1).padStart(2, "0");
    text.textContent = `${step.title}：${step.note}`;
    li.append(number, text);
    li.classList.toggle("done", index < state.stepIndex);
    li.classList.toggle("current", index === state.stepIndex);
    li.classList.toggle("error", state.wrongIndexes.has(index));
    checklistItems.append(li);
  });
}

function updateButtonHighlights(mode) {
  const expected = mode.sequence[state.stepIndex];
  itemButtonMeshes.forEach((mesh, item) => {
    const isExpected = expected?.item === item;
    mesh.scale.setScalar(isExpected && !mode.exam ? 1.08 : 1);
    mesh.material.opacity = isExpected && !mode.exam ? 1 : 0.9;
  });
}

function makeProgressTexture() {
  const mode = modes[state.mode];
  const lines = mode.sequence.map((step, index) => {
    const marker = index < state.stepIndex ? "✓" : index === state.stepIndex ? "→" : " ";
    return `${marker} ${String(index + 1).padStart(2, "0")} ${step.title}`;
  });
  return makeLabelTexture({
    title: mode.checklist,
    lines,
    accent: colors.teal,
    width: 1024,
    height: 820,
    lineHeight: 58,
    titleSize: 58,
    bodySize: 34,
  });
}

function makeFeedbackTexture() {
  const mode = modes[state.mode];
  const step = mode.sequence[state.stepIndex];
  const title = step ? step.title : "流程完成";
  const lines = step
    ? [step.note, state.message, `正确 ${state.correct}/${mode.sequence.length}  错误 ${state.errors}`]
    : [state.message, "可切换训练模式，或重置当前流程再次练习。"];

  return makeLabelTexture({
    title,
    lines,
    accent: state.errors > 0 ? colors.coral : colors.gold,
    width: 1024,
    height: 680,
    lineHeight: 62,
    titleSize: 60,
    bodySize: 38,
  });
}

function makePromptTexture() {
  const mode = modes[state.mode];
  const step = mode.sequence[state.stepIndex];
  const lines = step
    ? [
        mode.exam ? "考核模式不提示高亮，请独立选择。" : `下一步请选择：${step.title}`,
        "控制器射线对准项目，按扳机键确认。",
      ]
    : ["本轮流程已经完成。", "可在上方切换训练或考核模式。"];

  return makeLabelTexture({
    title: mode.label,
    lines,
    accent: mode.exam ? colors.coral : colors.teal,
    width: 1024,
    height: 420,
    lineHeight: 64,
    titleSize: 58,
    bodySize: 40,
  });
}

function makePlaneFromTexture(texture, width, height) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide })
  );
  return mesh;
}

function updateTexture(mesh, texture) {
  if (!mesh) return;
  const oldMap = mesh.material.map;
  mesh.material.map = texture;
  mesh.material.needsUpdate = true;
  oldMap?.dispose();
}

function makeButtonTexture(label, accent) {
  return makeLabelTexture({
    title: label,
    lines: [],
    accent,
    width: 768,
    height: 224,
    titleSize: label.length > 6 ? 52 : 60,
    bodySize: 32,
    lineHeight: 44,
    fill: "rgba(255,255,255,0.96)",
  });
}

function makeLabelTexture({
  title,
  lines,
  accent,
  width,
  height,
  titleSize = 54,
  bodySize = 34,
  lineHeight = 50,
  fill = "rgba(255,255,255,0.9)",
}) {
  const canvas2d = document.createElement("canvas");
  canvas2d.width = width;
  canvas2d.height = height;
  const ctx = canvas2d.getContext("2d");

  ctx.clearRect(0, 0, width, height);
  drawRoundedRect(ctx, 0, 0, width, height, 34, fill);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, height);

  ctx.fillStyle = colors.ink;
  ctx.font = `700 ${titleSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  ctx.textBaseline = "top";
  ctx.fillText(title, 52, 42);

  ctx.fillStyle = colors.muted;
  ctx.font = `500 ${bodySize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  let y = 42 + titleSize + 30;
  lines.forEach((line) => {
    const wrapped = wrapText(ctx, line, width - 104);
    wrapped.forEach((wrappedLine) => {
      if (y + lineHeight < height - 24) {
        ctx.fillText(wrappedLine, 52, y);
        y += lineHeight;
      }
    });
    y += 6;
  });

  const texture = new THREE.CanvasTexture(canvas2d);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function drawRoundedRect(ctx, x, y, width, height, radius, fill) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(29,36,32,0.16)";
  ctx.lineWidth = 4;
  ctx.stroke();
}

function wrapText(ctx, text, maxWidth) {
  const chars = [...text];
  const lines = [];
  let line = "";
  chars.forEach((char) => {
    const test = `${line}${char}`;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function handleControllerSelect(controller) {
  tempMatrix.identity().extractRotation(controller.matrixWorld);
  raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
  raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);

  const hit = findInteractiveHit(raycaster);
  if (hit) {
    pulse(hit.object);
    performAction(hit.object.userData.action);
  }
}

function findInteractiveHit(activeRaycaster) {
  const hits = activeRaycaster.intersectObjects(interactive, false);
  return hits[0];
}

function pulse(mesh) {
  const start = performance.now();
  const original = mesh.scale.clone();
  const tick = () => {
    const progress = Math.min((performance.now() - start) / 180, 1);
    const bump = 1 + Math.sin(progress * Math.PI) * 0.06;
    mesh.scale.copy(original).multiplyScalar(bump);
    if (progress < 1) requestAnimationFrame(tick);
    else mesh.scale.copy(original);
  };
  tick();
}

function showToast(message) {
  window.clearTimeout(activeToastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  activeToastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function render(time) {
  const seconds = time * 0.001;
  if (nurseGroup) {
    nurseGroup.rotation.y = Math.sin(seconds * 0.45) * 0.08;
  }

  const activeStep = modes[state.mode].sequence[state.stepIndex];
  if (activeStep && !modes[state.mode].exam) {
    const mesh = itemButtonMeshes.get(activeStep.item);
    if (mesh) {
      const scale = 1.04 + Math.sin(seconds * 3.2) * 0.025;
      mesh.scale.setScalar(scale);
    }
  }

  renderer.render(scene, camera);
}
