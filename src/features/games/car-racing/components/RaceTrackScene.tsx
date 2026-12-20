import { useEffect, useMemo, useRef, useState } from "react";
import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import type { GameOption, RacePlan } from "../types";
import { clamp, colorOf, positionAt, racingVehicleImage, serverNow } from "../utils";

export interface RaceTrackProps {
  options: GameOption[];
  plan: RacePlan | null;
  t: number;
  winner?: string | null;
  myOptions?: string[];
  selectedOption?: string | null;
  startAt?: string;
  endAt?: string;
  serverOffsetMs?: number;
}

interface Racer {
  option: GameOption;
  vehicle: Group;
  ring: Mesh;
  wheels: Mesh[];
}

const START_Z = 19;
const FINISH_Z = -19;
const ROAD_WIDTH = 14.2;
const LANE_COUNT = 4;
const LANE_WIDTH = ROAD_WIDTH / LANE_COUNT;
const LANE_X = Array.from(
  { length: LANE_COUNT },
  (_, index) => -ROAD_WIDTH / 2 + LANE_WIDTH * (index + 0.5),
);
const LANE_DIVIDER_X = Array.from(
  { length: LANE_COUNT - 1 },
  (_, index) => -ROAD_WIDTH / 2 + LANE_WIDTH * (index + 1),
);
const LANE_ORDER = ["MOTORBIKE", "SPORTS_CAR", "JEEP", "SEDAN"];

function box(
  parent: Group | Scene,
  size: [number, number, number],
  color: string | number,
  position: [number, number, number],
  options: { roughness?: number; metalness?: number; emissive?: string | number } = {},
) {
  const material = new MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.72,
    metalness: options.metalness ?? 0.08,
    ...(options.emissive !== undefined ? { emissive: options.emissive } : {}),
  });
  const mesh = new Mesh(new BoxGeometry(...size), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function buildVehicle(option: GameOption): Racer {
  const vehicle = new Group();
  const vehicleType = option.key.toUpperCase();
  const isBike = vehicleType === "MOTORBIKE" || vehicleType === "BIKE";
  const isJeep = vehicleType === "JEEP";
  const isSportsCar =
    vehicleType === "SPORTS_CAR" || vehicleType === "SPORTSCAR" || vehicleType === "SUPERCAR";
  const bodyColor = colorOf(option.key, option.color);
  const bodyMaterial = new MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.46,
  });
  const glassMaterial = new MeshStandardMaterial({
    color: "#a9eaff",
    roughness: 0.12,
    metalness: 0.24,
    transparent: true,
    opacity: 0.82,
  });
  const rubberMaterial = new MeshStandardMaterial({ color: "#10131e", roughness: 0.84 });
  const lampMaterial = new MeshBasicMaterial({ color: "#fff3c4" });
  const tailMaterial = new MeshBasicMaterial({ color: "#ff3b64" });
  const wheels: Mesh[] = [];

  if (isBike) {
    const body = new Mesh(new BoxGeometry(0.48, 0.38, 1.55), bodyMaterial);
    body.position.set(0, 0.9, 0);
    vehicle.add(body);
    const tank = new Mesh(new BoxGeometry(0.72, 0.36, 0.62), bodyMaterial);
    tank.position.set(0, 1.14, -0.12);
    vehicle.add(tank);
    const seat = new Mesh(new BoxGeometry(0.54, 0.16, 0.62), rubberMaterial);
    seat.position.set(0, 1.16, 0.62);
    vehicle.add(seat);
    const windshield = new Mesh(new BoxGeometry(0.46, 0.38, 0.12), glassMaterial);
    windshield.position.set(0, 1.38, -0.52);
    vehicle.add(windshield);
  } else {
    const body = new Mesh(
      new BoxGeometry(isJeep ? 1.96 : isSportsCar ? 1.92 : 1.7, isJeep ? 0.78 : 0.52, 3.35),
      bodyMaterial,
    );
    body.position.y = isJeep ? 0.86 : 0.69;
    vehicle.add(body);

    const hood = new Mesh(
      new BoxGeometry(isJeep ? 1.72 : 1.52, 0.18, isSportsCar ? 1.18 : 0.92),
      bodyMaterial,
    );
    hood.position.set(0, isJeep ? 1.28 : 0.99, -1.02);
    vehicle.add(hood);

    const cabin = new Mesh(
      new BoxGeometry(isJeep ? 1.5 : 1.24, isJeep ? 0.66 : 0.42, isJeep ? 1.72 : 1.4),
      glassMaterial,
    );
    cabin.position.set(0, isJeep ? 1.47 : 1.12, 0.08);
    vehicle.add(cabin);

    const roof = new Mesh(
      new BoxGeometry(isJeep ? 1.58 : 1.12, 0.14, isJeep ? 1.82 : 0.88),
      bodyMaterial,
    );
    roof.position.set(0, isJeep ? 1.84 : 1.39, 0.1);
    vehicle.add(roof);

    if (isSportsCar) {
      const spoiler = new Mesh(new BoxGeometry(1.82, 0.1, 0.32), bodyMaterial);
      spoiler.position.set(0, 0.98, 1.82);
      vehicle.add(spoiler);
      for (const x of [-0.72, 0.72]) {
        const support = new Mesh(new BoxGeometry(0.08, 0.32, 0.08), bodyMaterial);
        support.position.set(x, 0.82, 1.78);
        vehicle.add(support);
      }
    }

    if (isJeep) {
      const spareTire = new Mesh(new CylinderGeometry(0.42, 0.42, 0.3, 16), rubberMaterial);
      spareTire.rotation.x = Math.PI / 2;
      spareTire.position.set(0, 1.05, 1.82);
      vehicle.add(spareTire);
    }
  }

  const wheelPositions: Array<[number, number, number]> = isBike
    ? [[0, 0.48, -1.18], [0, 0.48, 1.18]]
    : [[-0.98, 0.48, -1.02], [0.98, 0.48, -1.02], [-0.98, 0.48, 1.02], [0.98, 0.48, 1.02]];
  for (const [x, y, z] of wheelPositions) {
    const radius = isBike ? 0.43 : isJeep ? 0.45 : 0.37;
    const tireWidth = isBike ? 0.3 : 0.25;
    const wheel = new Mesh(new CylinderGeometry(radius, radius, tireWidth, 16), rubberMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    vehicle.add(wheel);
    wheels.push(wheel);

    const rim = new Mesh(
      new CylinderGeometry(radius * 0.48, radius * 0.48, tireWidth + 0.01, 12),
      new MeshStandardMaterial({ color: "#b9d1e8", metalness: 0.78, roughness: 0.22 }),
    );
    rim.rotation.z = Math.PI / 2;
    rim.position.copy(wheel.position);
    vehicle.add(rim);
    wheels.push(rim);
  }

  const lampPositions = isBike ? [0] : [-0.58, 0.58];
  for (const x of lampPositions) {
    const headlamp = new Mesh(new BoxGeometry(0.34, 0.12, 0.1), lampMaterial);
    headlamp.position.set(x, isBike ? 1.2 : 0.78, -1.66);
    vehicle.add(headlamp);
    const tailLamp = new Mesh(new BoxGeometry(0.34, 0.12, 0.1), tailMaterial);
    tailLamp.position.set(x, isBike ? 1.1 : 0.78, 1.66);
    vehicle.add(tailLamp);
  }

  const ringMaterial = new MeshBasicMaterial({
    color: "#34d399",
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const ring = new Mesh(new TorusGeometry(1.48, 0.065, 8, 48), ringMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;

  const groundGlow = new Mesh(
    new PlaneGeometry(3.35, 4.75),
    new MeshBasicMaterial({
      color: bodyColor,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.035;
  vehicle.add(groundGlow, ring);

  return { option, vehicle, ring, wheels };
}

// Exported for scene-level regression tests; this is not part of the game UI API.
// eslint-disable-next-line react-refresh/only-export-components
export function createScene(options: GameOption[]) {
  const scene = new Scene();
  scene.background = new Color("#080b18");
  scene.fog = new Fog("#080b18", 53, 105);

  const camera = new PerspectiveCamera(43, 1, 0.1, 150);
  camera.position.set(0, 25, 37);
  camera.lookAt(0, 0, 0);

  scene.add(new AmbientLight("#b4c9ff", 1.75));
  const keyLight = new DirectionalLight("#fff1d2", 3.3);
  keyLight.position.set(-12, 27, 16);
  scene.add(keyLight);
  const neonLight = new DirectionalLight("#41dfff", 1.1);
  neonLight.position.set(8, 14, -22);
  scene.add(neonLight);

  const grass = new Mesh(
    new PlaneGeometry(110, 110),
    new MeshStandardMaterial({ color: "#101a2b", roughness: 0.98 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.18;
  scene.add(grass);

  const road = new Mesh(
    new PlaneGeometry(ROAD_WIDTH, 54),
    new MeshStandardMaterial({ color: "#20293a", roughness: 0.86, metalness: 0.08 }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.y = -0.03;
  scene.add(road);

  const markers = new Group();
  scene.add(markers);
  for (const x of LANE_DIVIDER_X) {
    for (let index = 0; index < 19; index += 1) {
      const dash = new Mesh(
        new BoxGeometry(0.07, 0.025, 1.35),
        new MeshBasicMaterial({ color: "#d8e9ff", transparent: true, opacity: 0.62 }),
      );
      dash.position.set(x, 0.015, -26 + index * 2.9);
      markers.add(dash);
    }
  }
  for (const edge of [-1, 1]) {
    const railX = edge * 7.25;
    for (let index = 0; index < 28; index += 1) {
      box(
        scene,
        [0.58, 0.09, 1.92],
        index % 2 === 0 ? "#e7455b" : "#f4f3ed",
        [edge * 6.98, 0.055, -26 + index * 1.96],
        { roughness: 0.54 },
      );
    }
    box(scene, [0.16, 0.48, 54], "#334960", [railX, 0.37, 0], {
      roughness: 0.4,
      metalness: 0.48,
    });
    box(scene, [4.4, 1.05, 54], "#18253b", [edge * 10.1, 0.25, 0], {
      roughness: 0.84,
    });
    box(scene, [0.12, 0.09, 54], edge < 0 ? "#27dfff" : "#ef70d2", [edge * 7.62, 0.78, 0], {
      roughness: 0.3,
      metalness: 0.2,
      emissive: edge < 0 ? "#13a3d1" : "#b12e8e",
    });
  }

  const lampMaterial = new MeshBasicMaterial({ color: "#baf5ff" });
  for (const z of [-17, -7, 5, 16]) {
    for (const x of [-9.2, 9.2]) {
      box(scene, [0.13, 4.2, 0.13], "#8aa0b9", [x, 2.1, z], { metalness: 0.62 });
      const lamp = new Mesh(new BoxGeometry(1.4, 0.16, 0.48), lampMaterial);
      lamp.position.set(x, 4.2, z);
      scene.add(lamp);
    }
  }

  for (const z of [-19, 21]) {
    const archColor = z === FINISH_Z ? "#a8d7e8" : "#7588a5";
    for (const x of [-7.3, 7.3]) {
      box(scene, [0.42, 4.6, 0.42], archColor, [x, 2.3, z], {
        roughness: 0.3,
        metalness: 0.72,
      });
    }
    box(scene, [15, 0.62, 0.44], "#13192b", [0, 4.55, z], {
      roughness: 0.32,
      metalness: 0.48,
      emissive: "#16233e",
    });
    box(scene, [14.2, 0.08, 0.14], "#58eaff", [0, 4.91, z], {
      roughness: 0.3,
      emissive: "#128ab8",
    });
  }

  const finishStripe = new Mesh(
    new PlaneGeometry(ROAD_WIDTH, 0.72),
    new MeshBasicMaterial({ color: "#f8fafc" }),
  );
  finishStripe.rotation.x = -Math.PI / 2;
  finishStripe.position.set(0, 0.025, FINISH_Z);
  scene.add(finishStripe);
  for (let index = 0; index < 14; index += 1) {
    const checker = new Mesh(
      new PlaneGeometry(1.02, 0.37),
      new MeshBasicMaterial({ color: index % 2 === 0 ? "#f8fafc" : "#111827" }),
    );
    checker.rotation.x = -Math.PI / 2;
    checker.position.set(-6.63 + index * 1.02, 0.032, FINISH_Z);
    scene.add(checker);
  }

  const racers = options.map((option, index) => {
    const racer = buildVehicle(option);
    racer.vehicle.position.set(LANE_X[index % LANE_X.length], 0, START_Z);
    scene.add(racer.vehicle);
    return racer;
  });

  return { scene, camera, racers, markers };
}

function disposeScene(scene: Scene) {
  const geometries = new Set<{ dispose: () => void }>();
  const materials = new Set<MeshStandardMaterial | MeshBasicMaterial>();
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      geometries.add(object.geometry);
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      objectMaterials.forEach((material) => {
        if (material instanceof MeshStandardMaterial || material instanceof MeshBasicMaterial) {
          materials.add(material);
        }
      });
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

function FallbackTrack({
  options,
  plan,
  t,
  winner,
  myOptions,
  selectedOption,
}: RaceTrackProps & { myOptions: string[] }) {
  const laneOptions = [...options].sort((a, b) => {
    const ai = LANE_ORDER.indexOf(a.key.toUpperCase());
    const bi = LANE_ORDER.indexOf(b.key.toUpperCase());
    return (ai < 0 ? LANE_ORDER.length : ai) - (bi < 0 ? LANE_ORDER.length : bi);
  });
  return (
    <div className="cr-race-fallback absolute inset-0 overflow-hidden rounded-[20px]" role="img" aria-label="Live car racing track">
      <div className="cr-race-fallback-glow absolute inset-0" />
      <div className="cr-fallback-road absolute inset-x-[9%] inset-y-[10%] overflow-hidden rounded-[45%] border-x-2 border-cyan-100/25 bg-[#161d31]/90">
        <div className="absolute inset-0 grid grid-cols-4">
          {laneOptions.map((option, index) => {
            const progress = plan ? positionAt(plan, option.key, t) : t;
            const image = racingVehicleImage(option.key, option.image);
            return (
              <div key={option.key} className="relative border-r border-dashed border-white/15 last:border-0">
                {myOptions.includes(option.key) && winner !== option.key && (
                  <span
                    data-testid="bet-marker"
                    className="absolute left-1/2 z-10 h-12 w-12 -translate-x-1/2 rounded-full border border-emerald-300/80 shadow-[0_0_22px_rgba(52,211,153,.48)]"
                    style={{ top: `${Math.max(4, 77 - progress * 62)}%` }}
                  />
                )}
                {selectedOption === option.key &&
                  !myOptions.includes(option.key) &&
                  winner !== option.key && (
                    <span
                      data-testid="selected-vehicle-marker"
                      className="absolute left-1/2 z-10 h-12 w-12 -translate-x-1/2 rounded-full border border-cyan-300/90 shadow-[0_0_22px_rgba(34,211,238,.5)]"
                      style={{ top: `${Math.max(4, 77 - progress * 62)}%` }}
                    />
                  )}
                {image && winner !== option.key && (
                  <img
                    src={image}
                    alt={option.name}
                    className="absolute left-1/2 h-10 w-12 -translate-x-1/2 object-contain drop-shadow-[0_7px_10px_rgba(0,0,0,.8)] transition-[top] duration-100"
                    style={{ top: `${Math.max(2, 78 - progress * 64)}%` }}
                  />
                )}
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-bold uppercase tracking-wider text-white/55">
                  {index + 1} · {option.name}
                </span>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 top-[15%] border-t border-dashed border-cyan-100/30" />
        <div className="absolute inset-x-0 top-[85%] border-t border-dashed border-cyan-100/30" />
      </div>
      <span className="absolute left-1/2 top-[3%] -translate-x-1/2 rounded-full border border-cyan-200/20 bg-slate-950/60 px-3 py-1 text-[9px] font-black uppercase tracking-[.2em] text-cyan-100">
        Finish
      </span>
    </div>
  );
}

/** WebGL scene keeps drawing at display refresh rate; the backend round plan remains authoritative. */
export function RaceTrack({
  options,
  plan,
  t,
  winner,
  myOptions = [],
  selectedOption = null,
  startAt,
  endAt,
  serverOffsetMs = 0,
}: RaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef({
    options,
    plan,
    t,
    winner,
    myOptions,
    selectedOption,
    startAt,
    endAt,
    serverOffsetMs,
  });
  const optionsRef = useRef(options);
  const [webglReady, setWebglReady] = useState(false);
  const optionSignature = useMemo(
    () => options.map((option) => `${option.key}:${option.color ?? ""}`).join("|"),
    [options],
  );
  const myOptionsSignature = [...new Set(myOptions)].sort().join("|");

  useEffect(() => {
    optionsRef.current = options;
    dataRef.current = {
      options,
      plan,
      t,
      winner,
      myOptions: myOptionsSignature ? myOptionsSignature.split("|") : [],
      selectedOption,
      startAt,
      endAt,
      serverOffsetMs,
    };
  }, [endAt, myOptionsSignature, options, plan, selectedOption, serverOffsetMs, startAt, t, winner]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: false,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.warn("WebGL is unavailable; using the lightweight racing fallback.", error);
      return;
    }

    const { scene, camera, racers, markers } = createScene(optionsRef.current);
    let disposed = false;
    const resize = () => {
      const width = Math.max(1, canvas.clientWidth || canvas.parentElement?.clientWidth || 1);
      const height = Math.max(1, canvas.clientHeight || canvas.parentElement?.clientHeight || 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    if (canvas.parentElement) observer?.observe(canvas.parentElement);
    window.addEventListener("resize", resize);
    resize();

    let previousFrameTime = 0;
    let elapsed = 0;
    let frame = 0;
    const setReadyFrame = window.requestAnimationFrame(() => setWebglReady(true));
    const animate = (time: number) => {
      if (disposed) return;
      const delta = previousFrameTime ? Math.min((time - previousFrameTime) / 1000, 0.05) : 0;
      previousFrameTime = time;
      elapsed += delta;
      const current = dataRef.current;
      const start = current.startAt ? Date.parse(current.startAt) : NaN;
      const end = current.endAt ? Date.parse(current.endAt) : NaN;
      const progress =
        Number.isFinite(start) && Number.isFinite(end) && end > start
          ? clamp((serverNow(current.serverOffsetMs) - start) / (end - start), 0, 1)
          : clamp(current.t, 0, 1);

      racers.forEach((racer, index) => {
        const racerProgress = current.plan
          ? positionAt(current.plan, racer.option.key, progress)
          : progress;
        const laneX = LANE_X[index % LANE_X.length];
        racer.vehicle.position.set(
          laneX,
          0.025 + Math.sin(elapsed * 8 + index * 1.7) * 0.035,
          START_Z + (FINISH_Z - START_Z) * racerProgress,
        );
        racer.vehicle.rotation.y = Math.sin(elapsed * 2.5 + index) * 0.018;
        racer.wheels.forEach((wheel, wheelIndex) => {
          wheel.rotation.x += delta * (5.5 + progress * 5) * (wheelIndex % 2 ? -1 : 1);
        });
        const isBet = current.myOptions.includes(racer.option.key);
        const isSelected = current.selectedOption === racer.option.key;
        racer.ring.visible = (isBet || isSelected) && current.winner !== racer.option.key;
        if (racer.ring.material instanceof MeshBasicMaterial) {
          racer.ring.material.color.set(isBet ? "#34d399" : "#59f4d0");
        }
        racer.ring.rotation.z += delta * 1.2;
      });

      markers.position.z = (elapsed * 5) % 2.9;
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(setReadyFrame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      renderer.dispose();
      disposeScene(scene);
    };
  }, [optionSignature]);

  return (
    <div className="cr-race-track relative isolate w-full overflow-hidden rounded-[20px] border border-cyan-100/20 shadow-[0_18px_48px_rgba(0,0,0,.48)]">
      {!webglReady && (
        <FallbackTrack
          options={options}
          plan={plan}
          t={t}
          winner={winner}
          myOptions={myOptions}
          selectedOption={selectedOption}
          startAt={startAt}
          endAt={endAt}
          serverOffsetMs={serverOffsetMs}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-label="Live 3D car racing track"
        className={`absolute inset-0 block h-full w-full transition-opacity duration-300 ${webglReady ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-1">
        <span
          className="h-full bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-400 shadow-[0_0_14px_rgba(103,232,249,.8)] transition-[width] duration-100"
          style={{ width: `${Math.max(3, clamp(t, 0, 1) * 100)}%` }}
        />
      </div>
      <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-white/10 bg-[#07101d]/65 px-2.5 py-1 text-[8px] font-black uppercase tracking-[.2em] text-cyan-100/80 backdrop-blur-md">
        Live circuit
      </div>
      <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-white/10 bg-[#07101d]/65 px-2.5 py-1 text-[8px] font-black uppercase tracking-[.16em] text-white/75 backdrop-blur-md">
        {Math.max(0, Math.ceil((1 - clamp(t, 0, 1)) * 100))}% to finish
      </div>
    </div>
  );
}
