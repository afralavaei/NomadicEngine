import { AuthApi, auth } from "./firebaseClient.js";
import { createViewer } from "./viewer.js";
import { createControls } from "./controls.js";
import { createWarpIntegration } from "./warpIntegration.js";
import { initParamsUi } from "./paramsUi.js";
import { initChatUi } from "./chatUi.js";

if (window.lucide && window.lucide.createIcons) {
  window.lucide.createIcons();
}

const panelToolbar = document.querySelector(".panel.toolbar");
const panelSliders = document.querySelector(".panel.sliders");
const panelChat = document.querySelector(".panel.chat");
const panelToolSlider = document.querySelector(".builder-tool-slider");

function togglePanel(el) {
  if (!el) return;
  el.classList.toggle("hidden");
}

document.getElementById("btnToggleToolbar")?.addEventListener("click", () => {
  togglePanel(panelToolbar);
  togglePanel(panelToolSlider);
});
document.getElementById("btnToggleParams")?.addEventListener("click", () => togglePanel(panelSliders));
document.getElementById("btnToggleChat")?.addEventListener("click", () => togglePanel(panelChat));

window.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
  if (e.key === "1") {
    togglePanel(panelToolbar);
    togglePanel(panelToolSlider);
  }
  if (e.key === "2") togglePanel(panelSliders);
  if (e.key === "3") togglePanel(panelChat);
});

document.getElementById("btnBack")?.addEventListener("click", () => {
  window.location.href = "configurator-generating.html";
});

document.getElementById("btnSaveDesign")?.addEventListener("click", () => {
  alert("Design saved.");
});

document.getElementById("btnCheckout")?.addEventListener("click", () => {
  window.location.href = "configurator-checkout.html";
});

function loadBuilderState() {
  return {
    destination: JSON.parse(sessionStorage.getItem("nomadicDestination") || "null"),
    occupants: JSON.parse(sessionStorage.getItem("nomadicOccupants") || '{"adults":2,"children":0}'),
    prototype: sessionStorage.getItem("nomadicPrototype") || "Custom",
  };
}

function fillSummary(state) {
  const dest = state.destination || null;
  const occ = state.occupants || { adults: 0, children: 0 };

  const coordsEl = document.getElementById("summaryCoords");
  const occEl = document.getElementById("summaryOccupants");
  const durEl = document.getElementById("summaryDuration");
  const offgridEl = document.getElementById("summaryOffgrid");
  const funcsEl = document.getElementById("summaryFunctions");
  const protoEl = document.getElementById("summaryPrototype");

  if (coordsEl) {
    if (dest && typeof dest.lat === "number" && typeof dest.lng === "number") {
      coordsEl.textContent = `${dest.lat.toFixed(4)}, ${dest.lng.toFixed(4)}`;
    } else {
      coordsEl.textContent = "–";
    }
  }

  if (occEl) {
    const adults = occ.adults || 0;
    const children = occ.children || 0;
    const total = adults + children;
    occEl.textContent = total
      ? `${total} (${adults} adults, ${children} children)`
      : "Not specified";
  }

  if (durEl) {
    const map = {
      "1-3-weeks": "1–3 weeks",
      "1-3-months": "1–3 months",
      "3-12-months": "3–12 months",
    };
    durEl.textContent = map[occ.duration] || "Not specified";
  }

  if (offgridEl) {
    if (occ.offgrid === "yes") offgridEl.textContent = "Yes";
    else if (occ.offgrid === "no") offgridEl.textContent = "No";
    else offgridEl.textContent = "Not specified";
  }

  if (funcsEl) {
    const list = Array.isArray(occ.functions) ? occ.functions : [];
    if (list.length) {
      const labelMap = {
        "living": "Living",
        "working": "Working",
        "storage": "Storage",
        "lab": "Lab",
        "wellness": "Wellness",
        "outdoor-gathering": "Outdoor / Gathering",
      };
      funcsEl.textContent = list.map((k) => labelMap[k] || k).join(", ");
    } else {
      funcsEl.textContent = "Not specified";
    }
  }

  if (protoEl) protoEl.textContent = state.prototype;
}

AuthApi.onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("../login.html");
    return;
  }

  const state = loadBuilderState();
  fillSummary(state);

  const viewer = createViewer();

  createControls({
    camera: viewer.camera,
    renderer: viewer.renderer,
    scene: viewer.scene,
    ui: {
      btnMove: document.getElementById("btnMove"),
      btnRotate: document.getElementById("btnRotate"),
      btnScale: document.getElementById("btnScale"),
      selectedName: document.getElementById("selectedName"),
    },
  });

  const statusText = document.getElementById("statusText");
  const connectionDot = document.getElementById("connectionDot");

  const warp = createWarpIntegration({
    scene: viewer.scene,
    room: "nomadic_engine_demo_room",
    onStatus: (stateText) => {
      if (statusText) statusText.textContent = stateText;
      if (connectionDot) {
        connectionDot.classList.remove("connected", "connecting");
        if (stateText === "connected") connectionDot.classList.add("connected");
        else if (stateText === "connecting") connectionDot.classList.add("connecting");
      }
    },
  });

const paramsUiHandle = initParamsUi({
  warp: {
    sendParams: (p) => {
      console.log("sending params:", p);
      return warp.sendParams(p);
    },
  },
  throttle: 80,
  sendAll: true,
  mappings: [
    {
      sliderId: "sCellSize",
      valueId: "vCellSize",
      key: "cellSize",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sHeight",
      valueId: "vHeight",
      key: "height",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sWidth",
      valueId: "vWidth",
      key: "width",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sHA",
      valueId: "vHA",
      key: "hA",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sHB",
      valueId: "vHB",
      key: "hB",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sHC",
      valueId: "vHC",
      key: "hC",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sMinHeight",
      valueId: "vMinHeight",
      key: "minimumHeight",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sRibDistance",
      valueId: "vRibDistance",
      key: "ribDistance",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
    {
      sliderId: "sCount",
      valueId: "vCount",
      key: "count",
      format: (v) => String(v),
      toNumber: (x) => Number(x),
    },
  ],
});

  initChatUi({
    warp: {
      sendParams: (p) => warp.sendParams(p),
    },
    getBaseParams: () => paramsUiHandle.currentParams,
  });


  // send once on load to make sure GH receives initial values
  paramsUiHandle.pushAll();

  // tool slider under Move / Rotate / Scale
  const toolSlider = document.getElementById("toolSlider");
  const toolSliderLabel = document.getElementById("toolSliderLabel");
  const toolSliderValue = document.getElementById("toolSliderValue");
  const btnMove = document.getElementById("btnMove");
  const btnRotate = document.getElementById("btnRotate");
  const btnScale = document.getElementById("btnScale");

  let currentTool = "move";

  function configureToolSlider(tool) {
    if (!toolSlider || !toolSliderLabel || !toolSliderValue) return;

    currentTool = tool;

    if (tool === "move") {
      toolSlider.min = "-10";
      toolSlider.max = "10";
      toolSlider.step = "1";
      toolSlider.value = "0";
      toolSliderLabel.textContent = "Move amount";
    } else if (tool === "rotate") {
      toolSlider.min = "0";
      toolSlider.max = "360";
      toolSlider.step = "1";
      toolSlider.value = "0";
      toolSliderLabel.textContent = "Rotation (°)";
    } else if (tool === "scale") {
      toolSlider.min = "0.5";
      toolSlider.max = "2";
      toolSlider.step = "0.1";
      toolSlider.value = "1";
      toolSliderLabel.textContent = "Scale factor";
    }
    toolSliderValue.textContent = toolSlider.value;
  }

  btnMove?.addEventListener("click", () => configureToolSlider("move"));
  btnRotate?.addEventListener("click", () => configureToolSlider("rotate"));
  btnScale?.addEventListener("click", () => configureToolSlider("scale"));

  toolSlider?.addEventListener("input", () => {
    toolSliderValue.textContent = toolSlider.value;

    const v = Number(toolSlider.value);
    let payload = {};
    if (currentTool === "move") {
      payload = { moveAmount: v };
    } else if (currentTool === "rotate") {
      payload = { rotationDeg: v };
    } else if (currentTool === "scale") {
      payload = { scaleFactor: v };
    }
    if (Object.keys(payload).length) {
      warp.sendParams(payload);
    }
  });

  configureToolSlider("move");
});