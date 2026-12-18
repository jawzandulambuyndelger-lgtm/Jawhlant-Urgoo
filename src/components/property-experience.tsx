"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Expand,
  Layers3,
  LoaderCircle,
  Move3D,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  apartments,
  blocks,
  floors,
  hotspots,
  threeRoomAreas,
  type Apartment,
  type ApartmentCode,
  type Block,
} from "@/lib/project";
import type { CameraCommand } from "./scene";
import {
  apartmentCenters,
  type ExplorationMode,
  type FloorHover,
} from "@/lib/exploration";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { animateDialog, useContentMotion } from "@/lib/use-content-motion";
const Scene = dynamic(() => import("./scene"), {
  ssr: false,
  loading: () => (
    <div className="scene-loading">
      <LoaderCircle className="spin" />
      <span>Таны шинэ өргөөг бэлтгэж байна…</span>
    </div>
  ),
});
const initialCommand: CameraCommand = { id: 0, view: "reset" };

export function FloorPlan({
  selected,
  onSelect,
  small = false,
}: {
  selected?: ApartmentCode;
  onSelect?: (a: Apartment) => void;
  small?: boolean;
}) {
  const [hovered, setHovered] = useState<Apartment>();
  return (
    <div className={`floor-plan ${small ? "small" : ""}`}>
      <Image
        src="/images/master-plan.webp"
        alt="4–15-р давхрын ижил мастер план. Хойд: A2, A3; баруун: B2, B1; зүүн: B3, B4; урд: A1, A4."
        width={960}
        height={768}
        sizes={small ? "160px" : "(max-width: 760px) 100vw, 700px"}
      />
      <svg viewBox="0 0 960 768" aria-label="Байр сонгох интерактив план">
        {apartments.map((a) => (
          <g
            key={a.code}
            role={onSelect ? "button" : "img"}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={`${a.code}, ${a.rooms} өрөө, ${a.area} м², ${a.direction}`}
            aria-pressed={onSelect ? selected === a.code : undefined}
            onClick={() => onSelect?.(a)}
            onMouseEnter={() => {
              if (onSelect && !small) setHovered(a);
            }}
            onMouseLeave={() => setHovered(undefined)}
            onFocus={() => {
              if (onSelect && !small) setHovered(a);
            }}
            onBlur={() => setHovered(undefined)}
            onKeyDown={(e) => {
              if (onSelect && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect(a);
              }
            }}
            className={selected === a.code ? "selected" : ""}
          >
            <title>{`${a.code} · ${a.rooms} өрөө · ${a.area} м²`}</title>
            <polygon points={a.polygon} />
          </g>
        ))}
      </svg>
      {hovered && (
        <div
          className="floor-plan-tooltip"
          role="status"
          style={{
            left: `${(apartmentCenters[hovered.code][0] / 960) * 100}%`,
            top: `${(apartmentCenters[hovered.code][1] / 768) * 100}%`,
          }}
        >
          <strong>{hovered.code}</strong>
          <span>
            {hovered.rooms} өрөө · {hovered.area} м²
          </span>
        </div>
      )}
    </div>
  );
}

function ApartmentDialog({
  apartment,
  block,
  floor,
  onClose,
  onCalculate,
}: {
  apartment: Apartment;
  block: Block;
  floor: number;
  onClose: () => void;
  onCalculate: (area: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"reference" | "model">("reference");
  const [roomCameraMoving, setRoomCameraMoving] = useState(false);
  const [command, setCommand] = useState<CameraCommand>(initialCommand);
  useContentMotion(dialog, tab, ".apartment-view");
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    const stopMotion = el ? animateDialog(el) : undefined;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      stopMotion?.();
      el?.close();
      document.body.style.overflow = old;
    };
  }, []);
  const roomAreas =
    apartment.rooms === 3
      ? threeRoomAreas
      : apartment.code === "B3" || apartment.code === "B4"
        ? ([
            ["Зочны өрөө", 17.7],
            ["Гал тогоо", 4.53],
            ["Унтлагын өрөө", 11.42],
            ["Ариун цэврийн өрөө", 4.87],
            ["Үүдний хэсэг", 3.07],
            ["Тагт /0.5%/", 1.84],
          ] as const)
        : ([
            ["Зочны өрөө", null],
            ["Гал тогоо", null],
            ["Унтлагын өрөө", null],
            ["Ариун цэврийн өрөө", null],
            ["Үүдний хэсэг", null],
            ["Тагт", null],
          ] as const);
  function view(v: CameraCommand["view"]) {
    setCommand((c) => ({ id: c.id + 1, view: v }));
  }
  return (
    <dialog
      ref={dialog}
      className="apartment-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="apartment-title"
    >
      <div className="dialog-inner">
        <button
          className="close-dialog icon-button"
          aria-label="Байрны дэлгэрэнгүйг хаах"
          onClick={onClose}
        >
          <X />
        </button>
        <div className="dialog-top">
          <span className="eyebrow">
            {blocks[block].name} / {floor}-р давхар
          </span>
          <h2 id="apartment-title">
            Таны шинэ гэр. <em>{apartment.code}</em>
          </h2>
        </div>
        <div className="dialog-grid">
          <div>
            <div
              className="view-tabs"
              role="tablist"
              aria-label="Байрны дүрслэл"
            >
              {(
                [
                  ["reference", "Эх 3D зураг"],
                  ["model", "3D загвар"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  role="tab"
                  id={`tab-${v}`}
                  aria-controls="apartment-view"
                  aria-selected={tab === v}
                  onClick={() => {
                    setTab(v);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              className="apartment-view"
              data-camera-moving={roomCameraMoving}
              id="apartment-view"
              role="tabpanel"
              aria-labelledby={`tab-${tab}`}
            >
              {tab === "reference" ? (
                <Image
                  src={`/images/${apartment.image}-view.webp`}
                  alt={`${apartment.code} байрны захиалагчийн эх интерьер рендер`}
                  fill
                  sizes="(max-width: 760px) 90vw, 700px"
                  className="apartment-render"
                />
              ) : (
                <>
                  <Scene
                    block={block}
                    floor={floor}
                    onBlock={() => {}}
                    onFloor={() => {}}
                    hotspot=""
                    onHotspot={() => {}}
                    command={command}
                    rotate={false}
                    interior
                    code={apartment.code}
                    room="overview"
                    onCameraMoving={setRoomCameraMoving}
                  />
                  <div className="interior-label">
                    Эх план, рендерт суурилсан 3D загвар
                  </div>
                  <div className="interior-controls">
                    <button
                      className="icon-button"
                      onClick={() => view("in")}
                      aria-label="Интерьер томруулах"
                    >
                      <ZoomIn />
                    </button>
                    <button
                      className="icon-button"
                      onClick={() => view("out")}
                      aria-label="Интерьер багасгах"
                    >
                      <ZoomOut />
                    </button>
                    <button
                      className="icon-button"
                      onClick={() => {
                        view("reset");
                      }}
                      aria-label="Байрны ерөнхий харагдац"
                    >
                      <RotateCcw />
                    </button>
                  </div>
                </>
              )}
            </div>
            {tab === "model" && (
              <p className="source-note">
                Мастер планын хэлбэр, өрөөний хуваалт болон эх рендерийн
                тавилга, өнгөлгөөнд тулгуурласан 3D сэргээн загварчлал.
                Батлагдсан ажлын зураг биш.
              </p>
            )}
            <a
              className="text-link source-link"
              href={`/images/${apartment.image}-source.webp`}
              target="_blank"
              rel="noreferrer"
            >
              Эх зургийг бүтнээр харах <Expand size={14} />
            </a>
          </div>
          <aside className="apartment-info">
            <div className="apartment-facts">
              <div>
                <strong>{apartment.rooms}</strong>
                <span>өрөө</span>
              </div>
              <div>
                <strong>{apartment.area}</strong>
                <span>м² нийт талбай</span>
              </div>
              <div>
                <Compass size={25} />
                <span>{apartment.direction} харсан</span>
              </div>
            </div>
            <h3>Өрөөний талбай</h3>
            <dl className="room-areas">
              {roomAreas.map(([name, area]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    {area === null ? "Баталгаажуулна" : `${area.toFixed(2)} м²`}
                  </dd>
                </div>
              ))}
            </dl>
            {apartment.sourceNote && (
              <p className="source-note warning">{apartment.sourceNote}</p>
            )}
            <div className="plan-thumbnail">
              <FloorPlan selected={apartment.code} small />
              <span>Давхар дахь байрлал</span>
            </div>
            {block === "B" ? (
              <button
                className="button gold"
                onClick={() => onCalculate(apartment.area)}
              >
                Үнийн тооцоо хийх <ArrowRight size={17} />
              </button>
            ) : (
              <p className="sold-note">
                <Check size={18} /> А блокийн захиалга дууссан
              </p>
            )}
          </aside>
        </div>
      </div>
    </dialog>
  );
}

export default function PropertyExperience({
  onCalculate,
}: {
  onCalculate: (area: number) => void;
}) {
  const [block, setBlock] = useState<Block>("B");
  const [floor, setFloor] = useState(8);
  const [mode, setMode] = useState<ExplorationMode>("site");
  const [hoveredFloor, setHoveredFloor] = useState<FloorHover>(null);
  const [hoveredUnit, setHoveredUnit] = useState<ApartmentCode | null>(null);
  const [cameraMoving, setCameraMoving] = useState(false);
  const pendingApartment = useRef<Apartment | undefined>(undefined);
  const [activeApartment, setActiveApartment] = useState<ApartmentCode>();
  const reduced = useReducedMotion();
  const [hotspot, setHotspot] = useState("play");
  const [command, setCommand] = useState<CameraCommand>(initialCommand);
  const [rotate, setRotate] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<Apartment>();
  const [filter, setFilter] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const hotspotPanel = useRef<HTMLDivElement>(null);
  useContentMotion(hotspotPanel, hotspot, "h3, p");
  const finishApartmentTransition = useCallback(() => {
    const apartment = pendingApartment.current;
    if (!apartment) return;
    pendingApartment.current = undefined;
    setSelected(apartment);
  }, []);
  const cancelApartmentTransition = useCallback(() => {
    pendingApartment.current = undefined;
  }, []);
  const hoverFloor = useCallback(
    (hover: FloorHover) =>
      setHoveredFloor((previous) =>
        previous?.floor === hover?.floor && previous?.block === hover?.block
          ? previous
          : hover,
      ),
    [],
  );
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function view(v: CameraCommand["view"]) {
    pendingApartment.current = undefined;
    if (!["in", "out"].includes(v)) {
      setMode("site");
      hoverFloor(null);
    }
    setCommand((c) => ({ id: c.id + 1, view: v }));
  }
  function selectBlock(b: Block) {
    setRotate(false);
    setBlock(b);
    setMode("building");
    hoverFloor(null);
    pendingApartment.current = undefined;
    setCommand((c) => ({ id: c.id + 1, view: "block", block: b }));
  }
  function selectHotspot(id: string) {
    setHotspot(id);
    setMode("site");
    setRotate(false);
    hoverFloor(null);
    pendingApartment.current = undefined;
    setCommand((c) => ({ id: c.id + 1, view: "hotspot", hotspot: id }));
  }
  function selectFloor(n: number, b: Block = block) {
    if (n >= 1 && n <= 3) {
      setHotspot("retail");
      setMode("site");
      setRotate(false);
      hoverFloor({ block: "podium", floor: n });
      pendingApartment.current = undefined;
      setCommand((c) => ({
        id: c.id + 1,
        view: "hotspot",
        hotspot: "retail",
        floor: n,
      }));
      return;
    }
    setBlock(b);
    setFloor(n);
    setMode("floor");
    setRotate(false);
    hoverFloor(null);
    pendingApartment.current = undefined;
    setCommand((c) => ({ id: c.id + 1, view: "floor", block: b, floor: n }));
  }
  function openApartment(a: Apartment, from3d = false) {
    pendingApartment.current = undefined;
    setActiveApartment(a.code);
    if (from3d) {
      setCommand((c) => ({
        id: c.id + 1,
        view: "apartment",
        apartment: a.code,
      }));
      pendingApartment.current = a;
    } else setSelected(a);
  }
  const activeHotspot = hotspots.find((h) => h.id === hotspot)!;
  return (
    <>
      <section id="explore" className="experience section-pad" ref={container}>
        <div className="section-heading">
          <div>
            <span className="eyebrow">02 / ОРОН ЗАЙГ МЭДЭР</span>
            <h2>
              Ирээдүйн гэрээ
              <br />
              <em>өнцөг бүрээс.</em>
            </h2>
          </div>
          <p>
            Хотхоноороо зочилж, өөрт тохирох
            <br />
            блок, давхар, байраа сонгоорой.
          </p>
        </div>
        <div className="experience-toolbar">
          <div className="block-tabs" aria-label="Блок сонгох">
            {(["B", "A"] as Block[]).map((b) => (
              <button
                key={b}
                aria-pressed={block === b}
                className={block === b ? "active" : ""}
                onClick={() => selectBlock(b)}
              >
                <strong>{blocks[b].name}</strong>
                <span className={b === "B" ? "available" : ""}>
                  <i />
                  {blocks[b].status}
                </span>
              </button>
            ))}
          </div>
          <span className="concept-label">
            <Move3D size={16} /> Шинэ эх зурагт суурилсан концепц 3D
          </span>
        </div>
        <div
          className="scene-mode-nav"
          role="group"
          aria-label="3D аяллын түвшин"
        >
          <button aria-pressed={mode === "site"} onClick={() => view("reset")}>
            01 · Хотхон
          </button>
          <button
            aria-pressed={mode === "building"}
            onClick={() => selectBlock(block)}
          >
            02 · Барилга
          </button>
          <button
            aria-pressed={mode === "floor"}
            onClick={() => selectFloor(floor)}
          >
            03 · 3D давхар
          </button>
          <button
            onClick={() =>
              plan.current?.scrollIntoView({
                behavior: reduced ? "instant" : "smooth",
                block: "start",
              })
            }
          >
            04 · Эх план <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="scene-layout">
          <div
            className="scene-stage"
            data-testid="building-scene"
            data-mode={mode}
            data-hover-floor={hoveredFloor?.floor || ""}
            data-hover-block={hoveredFloor?.block || ""}
            data-camera-moving={cameraMoving}
          >
            {loaded ? (
              <Scene
                block={block}
                floor={floor}
                onFloor={selectFloor}
                onBlock={selectBlock}
                hotspot={hotspot}
                onHotspot={selectHotspot}
                mode={mode}
                hovered={hoveredFloor}
                onHover={hoverFloor}
                onCameraMoving={setCameraMoving}
                onCameraSettled={finishApartmentTransition}
                onCameraInteraction={cancelApartmentTransition}
                onApartment={(code) =>
                  openApartment(
                    apartments.find((a) => a.code === code)!,
                    true,
                  )
                }
                onApartmentHover={setHoveredUnit}
                command={command}
                rotate={rotate}
              />
            ) : (
              <Image
                src="/images/building-latest-reference.webp"
                alt="Жавхлант Өргөө хотхоны архитектурын эх рендер"
                fill
                sizes="100vw"
              />
            )}
            <div className="scene-title">
              <span>ЖАВХЛАНТ ӨРГӨӨ</span>
              <small>
                {mode === "floor"
                  ? `${blocks[block].name} · ${floor}-р давхар · ТАВИЛГАТАЙ 3D ПЛАН`
                  : "ХОТХОНЫ ЕРӨНХИЙ ТӨЛӨВЛӨЛТ"}
              </small>
            </div>
            <div
              className="floor-hover-info"
              role="status"
              aria-live="polite"
              key={`${hoveredFloor?.block}-${hoveredFloor?.floor}-${hoveredUnit}-${mode}`}
            >
              {hoveredFloor ? (
                <>
                  <strong>{hoveredFloor.floor}-р давхар</strong>
                  <span>
                    {hoveredFloor.block === "podium"
                      ? "Худалдаа, үйлчилгээ · Дарж ойртуулна"
                      : `${blocks[hoveredFloor.block].name} · Дарж 3D давхарт орно`}
                  </span>
                </>
              ) : mode === "floor" ? (
                <>
                  <strong>{hoveredUnit || `${floor}-р давхар`}</strong>
                  <span>
                    {hoveredUnit
                      ? `${apartments.find((a) => a.code === hoveredUnit)!.rooms} өрөө · ${apartments.find((a) => a.code === hoveredUnit)!.area} м²`
                      : "Айл дээр дарж интерьерийг үзнэ үү"}
                  </span>
                </>
              ) : (
                <>
                  <strong>Давхраа сонгоорой</strong>
                  <span>Mouse-аар тодруулна · Дарж нээнэ</span>
                </>
              )}
            </div>
            <div className="compass-mark">
              <span>Х</span>
              <Compass size={36} />
              <small>Концепц чиглэл</small>
            </div>
            <div className="camera-presets">
              {(
                [
                  ["front", "Урд"],
                  ["rear", "Хойд"],
                  ["left", "Зүүн тал"],
                  ["right", "Баруун тал"],
                  ["aerial", "Дээрээс"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  className={command.view === v ? "active" : ""}
                  onClick={() => view(v)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="scene-controls">
              <button
                aria-label="360° эргүүлэх"
                title="360° эргүүлэх"
                aria-pressed={rotate}
                onClick={() => setRotate((v) => !v)}
              >
                {rotate ? <Pause /> : <Play />}
                <span>360° эргүүлэх</span>
              </button>
              <button
                aria-label="Томруулах"
                title="Томруулах"
                onClick={() => view("in")}
              >
                <ZoomIn />
              </button>
              <button
                aria-label="Багасгах"
                title="Багасгах"
                onClick={() => view("out")}
              >
                <ZoomOut />
              </button>
              <button
                aria-label="Анхны байрлал"
                title="Анхны байрлал"
                onClick={() => {
                  setRotate(false);
                  view("reset");
                }}
              >
                <RotateCcw />
              </button>
            </div>
            <div className="scene-hint">
              Чирч эргүүлнэ · Хоёр хуруугаар томруулна
            </div>
          </div>
          <aside className="floor-sidebar">
            <Layers3 size={22} />
            <span>ДАВХАР</span>
            <div className="floor-buttons">
              {[...floors].reverse().map((n) => (
                <button
                  key={n}
                  aria-label={`${n}-р давхар сонгох`}
                  aria-pressed={floor === n}
                  className={floor === n ? "active" : ""}
                  onClick={() => selectFloor(n)}
                >
                  {String(n).padStart(2, "0")}
                </button>
              ))}
            </div>
            <small>
              4–15
              <br />
              Орон сууц
            </small>
          </aside>
        </div>
        <div className="site-details">
          <div className="hotspot-list">
            {hotspots.map((h, i) => (
              <button
                key={h.id}
                className={hotspot === h.id ? "active" : ""}
                aria-pressed={hotspot === h.id}
                onClick={() => selectHotspot(h.id)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {h.name}
              </button>
            ))}
          </div>
          <div className="hotspot-info" aria-live="polite" ref={hotspotPanel}>
            <span className="eyebrow">ОРЧНЫ ТӨЛӨВЛӨЛТ</span>
            <h3>{activeHotspot.name}</h3>
            <p>{activeHotspot.detail}</p>
            <small>
              Зогсоол, явган зам, ногоон байгууламж, орцын дүрслэл нь концепц.
            </small>
          </div>
        </div>
      </section>
      <section
        id="apartments"
        className="apartment-section section-pad"
        ref={plan}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">03 / ӨӨРИЙН ОРОН ЗАЙГАА ОЛ</span>
            <h2>
              Амьдралд тань
              <br />
              <em>тохирох сонголт.</em>
            </h2>
          </div>
          <div className="plan-context">
            <span>{blocks[block].name}</span>
            <select
              aria-label="План харах давхар"
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
            >
              {floors.map((n) => (
                <option key={n} value={n}>
                  {n}-р давхар
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="plan-layout">
          <div className="master-plan-wrap">
            <span className="drawing-label">
              НЭГДСЭН ДАВХРЫН ПЛАН <span>4–15 ДАВХАР</span>
            </span>
            <FloorPlan
              selected={activeApartment}
              onSelect={(a) => openApartment(a)}
            />
            <p className="plan-help">
              <Move3D size={17} /> Байр дээр дарж интерьер болон дэлгэрэнгүй
              мэдээллийг үзнэ үү.
            </p>
          </div>
          <aside className="unit-list">
            <div className="unit-list-heading">
              <h3>{floor}-р давхрын байрууд</h3>
              <p>
                {block === "B"
                  ? "Б блокийн захиалга эхэлсэн. Байр тус бүрийн боломжийг утсаар баталгаажуулна уу."
                  : "А блокийн захиалга дууссан. Төлөвлөлтийг танилцах боломжтой."}
              </p>
            </div>
            <div className="filter-tabs" aria-label="Өрөөний тоогоор шүүх">
              {[
                [0, "Бүгд"],
                [2, "2 өрөө"],
                [3, "3 өрөө"],
              ].map(([v, label]) => (
                <button
                  key={v}
                  className={filter === v ? "active" : ""}
                  aria-pressed={filter === v}
                  onClick={() => setFilter(Number(v))}
                >
                  {label}
                </button>
              ))}
            </div>
            {apartments
              .filter((a) => filter === 0 || a.rooms === filter)
              .map((a) => (
                <button
                  key={a.code}
                  className={`unit-row${activeApartment === a.code ? " selected" : ""}`}
                  aria-pressed={activeApartment === a.code}
                  onClick={() => openApartment(a)}
                  aria-label={`${a.code} байрны дэлгэрэнгүй`}
                >
                  <span className="unit-code">{a.code}</span>
                  <span>
                    {a.rooms} өрөө<small>{a.direction} харсан</small>
                  </span>
                  <strong>
                    {a.area}
                    <small>м²</small>
                  </strong>
                  <ArrowUpRight size={19} />
                </button>
              ))}
            <p className="source-note">
              <Layers3 size={15} /> 4–15-р давхарт нэг ижил мастер план
              ашиглана.
            </p>
          </aside>
        </div>
      </section>
      {selected && (
        <ApartmentDialog
          key={`${selected.code}-${block}`}
          apartment={selected}
          block={block}
          floor={floor}
          onClose={() => setSelected(undefined)}
          onCalculate={(area) => {
            setSelected(undefined);
            onCalculate(area);
          }}
        />
      )}
    </>
  );
}
