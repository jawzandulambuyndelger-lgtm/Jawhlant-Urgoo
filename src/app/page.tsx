"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  Cuboid,
  Facebook,
  GraduationCap,
  MapPin,
  Menu,
  Move3D,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Square,
  Store,
  X,
} from "lucide-react";
import PropertyExperience from "@/components/property-experience";
import PriceCalculator from "@/components/calculator";
import ArchitecturalMotion from "@/components/architectural-motion";
import { contacts } from "@/lib/project";
import { useActiveSection } from "@/lib/use-active-section";

function Brand() {
  return (
    <a href="#home" className="brand" aria-label="Жавхлант Өргөө нүүр">
      <svg viewBox="0 0 50 58" fill="none" aria-hidden="true">
        <path
          d="M20 49V9l11-6v46M20 17 9 23v26h11m11-32 11 6v26H31"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M24 7v42m11-30v30M13 21v28"
          stroke="currentColor"
          strokeWidth=".6"
        />
      </svg>
      <span>
        ЖАВХЛАНТ ӨРГӨӨ<small>ҮЙЛЧИЛГЭЭТЭЙ ОРОН СУУЦ</small>
      </span>
    </a>
  );
}
const navigation = [
  ["#home", "Нүүр"],
  ["#about", "Төслийн тухай"],
  ["#explore", "360° хотхон"],
  ["#apartments", "Байр сонгох"],
  ["#location", "Байршил"],
  ["#contact", "Холбоо барих"],
];
export default function Home() {
  const activeSection = useActiveSection();
  const [menu, setMenu] = useState(false);
  const [area, setArea] = useState(43.43);
  const [locationTab, setLocationTab] = useState("all");
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);
  function calculate(a: number) {
    setArea(a);
    document.getElementById("calculator")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const nearby = [
    { name: "8-р цэцэрлэг", type: "education" },
    { name: "21-р цэцэрлэг", type: "education" },
    { name: "44-р сургууль", type: "education" },
    { name: "53-р сургууль", type: "education" },
    { name: "Их Засаг их сургууль", type: "education" },
    { name: "Баянзүрх-2 худалдааны төв", type: "shopping" },
    { name: "Kaidu Mall", type: "shopping" },
  ];
  return (
    <>
      <ArchitecturalMotion />
      <a href="#main" className="skip-link">
        Үндсэн агуулга руу
      </a>
      <header className="header">
        <Brand />
        <nav className="desktop-nav" aria-label="Үндсэн цэс">
          {navigation.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className={href === activeSection ? "current" : ""}
              aria-current={href === activeSection ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          className="menu-toggle"
          aria-label={menu ? "Цэс хаах" : "Цэс нээх"}
          aria-expanded={menu}
          aria-controls="mobile-nav"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        {menu && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Гар утасны цэс"
          >
            {navigation.map(([href, label], i) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenu(false)}
                className={href === activeSection ? "current" : ""}
                aria-current={href === activeSection ? "location" : undefined}
              >
                <small>0{i + 1}</small>
                {label}
                <ArrowUpRight size={18} />
              </a>
            ))}
          </nav>
        )}
      </header>
      <main id="main">
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="hero-atmosphere" aria-hidden="true" />
            <span className="eyebrow hero-eyebrow">
              <i /> Б БЛОКИЙН ЗАХИАЛГА ЭХЭЛСЭН
            </span>
            <h1>
              <span className="hero-line">Таны тав тухтай</span>{" "}
              <span className="hero-line">амьдралын</span>{" "}
              <em className="hero-line">шинэ өргөө.</em>
            </h1>
            <p>
              Өдөр тутмын хэрэгцээ, тав тухтай амьдрал,
              <br className="desktop-br" /> худалдаа үйлчилгээ бүгд нэг дор.
            </p>
            <div className="hero-actions">
              <a href="#apartments" className="button gold">
                Байраа сонгох <ArrowUpRight size={19} />
              </a>
              <a href="#explore" className="hero-tour">
                <span>
                  <Move3D size={20} />
                </span>
                360° хотхон үзэх
              </a>
            </div>
            <div className="hero-location">
              <MapPin size={17} />
              <span>
                Баянзүрх дүүрэг, 40-р хороо
                <br />
                <small>Цайз захын зүүн урд · Төв зам дагуу</small>
              </span>
            </div>
            <span className="hero-edition">
              ЖАВХЛАНТ ӨРГӨӨ / ШИНЭ АМЬДРАЛЫН ЭХЛЭЛ
            </span>
          </div>
          <div className="hero-visual">
            <Image
              src="/images/street.webp"
              alt="Жавхлант Өргөө — нэгдсэн худалдаа үйлчилгээний төвтэй хоёр орон сууцны блок"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 62vw"
              className="hero-image"
            />
            <div className="visual-topline">
              <span>АМЬДРАЛЫН ШИНЭ ХЭМНЭЛ</span>
              <span>Улаанбаатар, Монгол</span>
            </div>
            <div className="hero-image-caption">
              <span>
                Хотын хэмнэл дунд.
                <br />
                <em>Таны тайван орон зай.</em>
              </span>
              <a href="#explore" aria-label="Хотхоны 360° дүрслэл үзэх">
                <ArrowDownRight size={25} />
              </a>
            </div>
            <div className="image-counter">
              <span>01</span>
              <i />
              03 <small>АРХИТЕКТУРЫН ДҮРСЛЭЛ</small>
            </div>
          </div>
        </section>
        <div className="project-strip">
          <div>
            <span className="strip-label">ХОЁР ӨРӨӨ</span>
            <strong>
              43.43 <small>м²</small>
            </strong>
          </div>
          <div>
            <span className="strip-label">ГУРВАН ӨРӨӨ</span>
            <strong>
              61.75 <small>м²</small>
            </strong>
          </div>
          <div className="strip-date">
            <CalendarDays size={26} strokeWidth={1} />
            <span>
              <span className="strip-label">АШИГЛАЛТАД ОРОХ ХУГАЦАА</span>
              <strong>
                2027 <small>оны I улирал</small>
              </strong>
            </span>
          </div>
          <a href="#about" className="strip-scroll">
            <span>
              ШИНЭ ГЭРТЭЙГЭЭ
              <br />
              ТАНИЛЦААРАЙ
            </span>
            <ArrowDown size={20} />
          </a>
        </div>
        <section id="about" className="about section-pad">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">01 / ЖАВХЛАНТ ӨРГӨӨ</span>
              <h2>
                Гэрээс эхлэх
                <br />
                <em>сайхан амьдрал.</em>
              </h2>
            </div>
            <div className="about-intro">
              <span className="fine-line" />
              <p>
                Тав тухтай гэр, хүүхдийн инээд, өдөр тутмын хэрэгцээ тань нэг
                дор. Жавхлант Өргөө — таны гэр бүлийн амьдралын шинэ хуудас.
              </p>
            </div>
          </div>
          <div className="about-grid reveal">
            <div className="about-image">
              <Image
                src="/images/exterior-detail.webp"
                alt="Жавхлант Өргөө хотхоны чулуун болон металл фасад, худалдааны төвийн дүрслэл"
                fill
                sizes="(max-width: 760px) 100vw, 55vw"
              />
              <span className="image-note">ТӨСЛИЙН АРХИТЕКТУРЫН РЕНДЕР</span>
            </div>
            <div className="about-content">
              <span className="eyebrow">НЭГ ХОТХОН. БҮХ БОЛОМЖ.</span>
              <h3>
                Өдөр бүрийг
                <br />
                илүү үнэ цэнтэй.
              </h3>
              <p>
                Худалдаа, үйлчилгээтэй орон сууцны хоёр блок. Гэр бүлийн
                хэрэгцээнд нийцсэн төлөвлөлт, төв зам дагуух байршил, өдөр
                тутмын тав тух.
              </p>
              <div className="about-numbers">
                <div>
                  <strong>2</strong>
                  <span>Орон сууцны блок</span>
                </div>
                <div>
                  <strong>4–15</strong>
                  <span>Орон сууцны давхар</span>
                </div>
                <div>
                  <strong>1–3</strong>
                  <span>Худалдаа, үйлчилгээ</span>
                </div>
                <div>
                  <strong>95–96</strong>
                  <span>Блок тус бүрийн байр /ойролцоогоор/</span>
                </div>
              </div>
              <a href="#explore" className="text-link">
                Хотхоноор зочлох <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </section>
        <PropertyExperience onCalculate={calculate} />
        <section className="quality section-pad" id="quality">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">04 / ЧАНАР, ХИЙЦЛЭЛ, ТАВ ТУХ</span>
              <h2>
                Үнэ цэнийг
                <br />
                <em>нарийн деталиас.</em>
              </h2>
            </div>
            <p>
              Өнөөдрийн сонголт.
              <br />
              Маргаашийн бат бөх үнэ цэнэ.
            </p>
          </div>
          <div className="quality-features reveal">
            {[
              {
                icon: Building2,
                title: "Бүрэн цутгамал хийц",
                desc: "Бүрэн төмөр бетон цутгамал бүтээц.",
              },
              {
                icon: LayersIcon,
                title: "Металл, чулуун фасад",
                desc: "Архитектурын өнгө төрхийг тодотгох материал.",
              },
              {
                icon: Square,
                title: "Чанартай цонх",
                desc: "Тав тухтай орчныг бүрдүүлэх шийдэл.",
              },
              {
                icon: ShieldCheck,
                title: "Чанартай материал",
                desc: "Сайн чанарын барилгын материал.",
              },
            ].map(({ icon: Icon, title, desc }, i) => (
              <div key={title}>
                <span className="feature-num">0{i + 1}</span>
                <Icon size={34} strokeWidth={1} />
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
          <div className="retail-feature reveal">
            <div className="retail-copy">
              <span className="eyebrow">
                ХУДАЛДАА, ҮЙЛЧИЛГЭЭНИЙ НЭГДСЭН ТӨВ
              </span>
              <h3>
                Танд хэрэгтэй бүхэн.
                <br />
                <em>Таны гэрийн дэргэд.</em>
              </h3>
              <p>
                1–3-р давхарт төлөвлөгдсөн худалдаа, үйлчилгээний талбай нь өдөр
                тутмын амьдралыг илүү хялбар, цагийг тань илүү үнэ цэнтэй
                болгоно.
              </p>
              <div className="retail-tags">
                <span>
                  <ShoppingBag size={18} /> Дэлгүүр, худалдаа
                </span>
                <span>
                  <Store size={18} /> Хоол, үйлчилгээ
                </span>
              </div>
            </div>
            <div className="retail-image">
              <Image
                src="/images/retail.webp"
                alt="Эх рендерт үзүүлсэн 1–3-р давхрын худалдаа, үйлчилгээний төв"
                fill
                sizes="(max-width: 760px) 100vw, 50vw"
              />
              <span>
                01–03 <small>ХУДАЛДАА, ҮЙЛЧИЛГЭЭ</small>
              </span>
            </div>
          </div>
        </section>
        <PriceCalculator area={area} onAreaChange={setArea} />
        <section className="location-section section-pad" id="location">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">06 / ХОТЫН АМЬДРАЛД ОЙР</span>
              <h2>
                Зөв байршил.
                <br />
                <em>Зөв эхлэл.</em>
              </h2>
            </div>
            <p>
              Сургууль, цэцэрлэг, худалдаа үйлчилгээ
              <br />
              бүхий хотын орчинд.
            </p>
          </div>
          <div className="location-layout">
            <div className="location-visual">
              <Image
                src="/images/location.webp"
                alt="Захиалагчийн байршлын агаарын зураг: Цайз зах, 44 ба 53-р сургууль, Баянзүрх-2 худалдааны төв"
                fill
                sizes="(max-width: 760px) 100vw, 65vw"
              />
              <div className="location-card">
                <MapPin size={24} />
                <div>
                  <strong>Жавхлант Өргөө</strong>
                  <span>БЗД, 40-р хороо · Цайз захын зүүн урд</span>
                </div>
              </div>
              <span className="map-source">Захиалагчийн байршлын эх зураг</span>
            </div>
            <div className="location-info">
              <div className="location-address">
                <MapPin size={23} />
                <h3>
                  Өдөр тутмын
                  <br />
                  хэрэгцээнд ойр.
                </h3>
                <p>
                  Улаанбаатар хот, Баянзүрх дүүрэг, 40-р хороо. Цайз модны захын
                  замын эсрэг талд, зүүн урд. Төв зам дагуу.
                </p>
              </div>
              <div className="filter-tabs" aria-label="Ойр орчмын ангилал">
                {[
                  ["all", "Бүгд"],
                  ["education", "Боловсрол"],
                  ["shopping", "Худалдаа"],
                ].map(([v, l]) => (
                  <button
                    key={v}
                    onClick={() => setLocationTab(v)}
                    aria-pressed={locationTab === v}
                    className={locationTab === v ? "active" : ""}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <ul className="nearby-list">
                {nearby
                  .filter(
                    (p) => locationTab === "all" || p.type === locationTab,
                  )
                  .map((p) => (
                    <li key={p.name}>
                      {p.type === "education" ? (
                        <GraduationCap size={19} />
                      ) : (
                        <ShoppingBag size={19} />
                      )}
                      <span>{p.name}</span>
                      <Check size={14} />
                    </li>
                  ))}
              </ul>
              <p className="source-note">
                Яг зай, зорчих хугацаа болон Google Maps-ийн баталгаажсан цэг
                ирээгүй тул таамагласан мэдээлэл оруулаагүй.
              </p>
            </div>
          </div>
        </section>
        <section className="timeline section-pad">
          <div>
            <span className="eyebrow">ШИНЭ ЭХЛЭЛИЙГ ХАМТДАА УГТАЯ</span>
            <h2>
              Таны шинэ хаяг.
              <br />
              <em>Таны шинэ түүх.</em>
            </h2>
            <p>2027 оны I улиралд ашиглалтад орохоор төлөвлөгдсөн.</p>
          </div>
          <div className="timeline-year">
            <span>2027</span>
            <div>
              <span>I УЛИРАЛ</span>
              <small>ТӨЛӨВЛӨСӨН ХУГАЦАА</small>
            </div>
          </div>
        </section>
        <section id="contact" className="contact-section section-pad">
          <div className="section-heading">
            <div>
              <span className="eyebrow">07 / ХОЛБОО БАРИХ</span>
              <h2>
                Шинэ гэрийнхээ тухай
                <br />
                <em>ярилцъя.</em>
              </h2>
            </div>
            <p>
              Байрны сонголт, үнэ, төлбөрийн нөхцөлөө
              <br />
              борлуулалтын албатай шууд холбогдон тодруулаарай.
            </p>
          </div>
          <div className="contact-grid">
            <div className="phone-list">
              {contacts.map((phone, i) => (
                <a href={`tel:${phone.replaceAll("-", "")}`} key={phone}>
                  <span>0{i + 1}</span>
                  <strong>{phone}</strong>
                  <ArrowUpRight size={22} />
                </a>
              ))}
            </div>
            <div className="contact-aside">
              <span className="eyebrow">БИДНИЙ ХАЯГ</span>
              <p>
                <MapPin size={19} />
                Улаанбаатар хот, Баянзүрх дүүрэг,
                <br />
                40-р хороо, Цайз захын зүүн урд.
              </p>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                <Facebook size={18} /> Facebook <ArrowUpRight size={16} />
              </a>
              <small>
                Ерөнхий Facebook холбоос · төслийн албан ёсны хуудас
                баталгаажаагүй.
              </small>
              <a
                className="text-link"
                href="https://javkhlantkhuleggroup.mn/"
                target="_blank"
                rel="noreferrer"
              >
                Жавхлант Хүлэг Групп <ArrowUpRight size={16} />
              </a>
              <div className="contact-status">
                <span className="status">
                  <i /> Б блокийн захиалга эхэлсэн
                </span>
                <span>А блокийн захиалга дууссан</span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <Brand />
        <span>
          © {new Date().getFullYear()} Жавхлант Өргөө. Бүх эрх хуулиар
          хамгаалагдсан.
        </span>
        <a href="#home">
          Эхлэл рүү <ArrowUpRight size={15} />
        </a>
      </footer>
      <a className="mobile-call" href="tel:80106001">
        <Phone size={18} />
        <span>Борлуулалтын алба</span>
        <strong>8010-6001</strong>
      </a>
    </>
  );
}
function LayersIcon({
  size = 24,
  strokeWidth = 1,
}: {
  size?: number;
  strokeWidth?: number;
}) {
  return <Cuboid size={size} strokeWidth={strokeWidth} />;
}
