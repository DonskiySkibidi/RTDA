"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Action = { book: ReactNode };
const limit = (p: number) => Math.min(1, Math.max(0, p));
const ease = (n: number) => {
  const x = limit(n);
  return x*x*(3-2*x);
};

// Each scene owns a few CSS properties. Only read layout while it's in view.
type Draw = (element: HTMLElement, height: number, reduced: boolean) => void;

function useScene(draw: Draw) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    const schedule = () => {
      if (!visible || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw(element, window.innerHeight, reduced.matches);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
      }
    }, { rootMargin: "150px 0px" });
    observer.observe(element);
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [draw]);
  return ref;
}

// Panoha's Bosch VP44, local coordinates in the 1000 × 656 photograph.
const silhouette = `M233 41L234 19Q235 14 240 14L482 19Q496 21 498 34L504 95L507 95L507 69Q508 59 516 61L530 65H565Q574 65 574 75V97L592 98Q598 98 598 109L608 117V130H704L720 154H742Q748 157 748 191L751 201L771 202Q779 202 783 255H822Q832 255 831 299L837 323L902 329Q905 309 928 317L970 316Q983 316 984 361Q984 401 973 405H927Q910 414 904 393L839 399Q835 432 822 433L792 434L783 466Q781 537 770 537H760L756 546H694L687 536Q680 536 679 558Q676 576 657 577Q642 577 635 562L607 558L603 549L585 544L561 548L518 629L475 630Q438 647 406 630L376 629L363 609L323 611L308 617L234 610L221 601L181 599Q163 598 170 557Q172 537 196 537L203 512L180 532L186 512L153 511L146 481L117 480L113 484H92L87 473H64Q43 451 63 430L88 428L97 419L144 415L139 388H105L96 393L73 389L69 386H39Q22 362 40 340L68 339L75 330H99L106 337H138L135 296L91 298L88 292H60Q42 270 59 250L89 248L95 241L119 242L124 247H136L139 229L150 226C137 173 107 133 170 76L170 56Q170 49 180 50L236 47ZM170 103Q139 136 166 221L190 215L187 204Q156 207 157 160Q157 137 171 136Z`;

function TickRing({ count }: { count: number }) {
  return Array.from({length: count}, (_, i) =>
    <path key={i} d={i%5 ? "M0-289v10" : "M0-298v25"} transform={`rotate(${i*360/count})`} />
  );
}

function PumpArt() {
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    // An SVG image can fail before React attaches the error handler.
    const probe = new Image();
    probe.onerror = () => setUnavailable(true);
    probe.src = "/bosch-vp44.jpg";
    return () => { probe.onerror = null; };
  }, []);
  if (unavailable) return null;
  return (
    <div className="assembly" aria-hidden="true">
      <svg className="pump-rim" viewBox="-310 -310 620 620" fill="none" stroke="currentColor">
        <TickRing count={120}/>
        <circle r="257" opacity=".38" />
        <path d="M-257 0a257 257 0 0 1 514 0" pathLength="1" strokeWidth="7" strokeDasharray="1" className="pressure"/>
      </svg>
      <svg className="pump-photo" viewBox="0 0 1000 656">
        <defs><clipPath id="vp44"><path d={silhouette} clipRule="evenodd"/></clipPath></defs>
        <g className="pipes" fill="none" strokeWidth="24" stroke="currentColor">
          {["M64 267H-45Q-93 267 -139 221L-264 96Q-298 62 -353 62H-900","M54 362H-900","M68 452H-45Q-93 452 -139 498L-264 623Q-298 657 -353 657H-900"].map(d =>
            <g key={d}>
              <path d={d} pathLength="1"/>
              <path d={d} pathLength="1" className="fuel" stroke="#fff4e8" strokeWidth="5"/>
            </g>
          )}
        </g>
        <image width="1000" height="656" href="/bosch-vp44.jpg" clipPath="url(#vp44)" onError={() => setUnavailable(true)}/>
      </svg>
    </div>
  );
}

const drawPump: Draw = (element, height, reduced) => {
  const bounds = element.querySelector<HTMLElement>(".pump-visual")!.getBoundingClientRect();
  const t = reduced ? 1 : (height - bounds.top) / (height*.63 + bounds.height*.5);
  element.style.setProperty("--fit", String(ease(t * 1.65)));
  element.style.setProperty("--flow", String(ease((t-.42)/.55)));
  element.style.setProperty("--arc", String(ease((t-.08)/.95)));
};

export function Pump({ book, credit }: Action & { credit: () => void }) {
  const ref = useScene(drawPump);
  return (
    <section className="pump" id="pump" ref={ref} aria-labelledby="pump-title">
      <div className="pump-visual">
        <PumpArt/>
        <button className="pump-info" onClick={credit} aria-label="О фото насоса Bosch VP44">Bosch VP44 <span>i</span></button>
      </div>
      <div className="pump-text">
        <h2 id="pump-title">Ремонт ТНВД</h2>
        <p>Если двигатель плохо заводится, глохнет на холостых или теряет тягу под нагрузкой, стоит проверить топливный насос высокого давления.</p>
        <dl>
          <div><dt>Диагностика ТНВД Common Rail</dt><dd>3 500 ₽</dd></div>
          <div><dt>Ремонт механического ТНВД</dt><dd>3 900 ₽</dd></div>
          <div><dt>Ремонт ТНВД Common Rail</dt><dd>6 000 ₽</dd></div>
        </dl>
        <p className="pump-note">При ремонте у нас диагностика бесплатна.</p>
        {book}
      </div>
    </section>
  );
}

const services = [
  { id: "testing", label: "Диагностика", items: [
    ["Форсунка Common Rail", "500 ₽", "Стендовая проверка одной форсунки."],
    ["ТНВД Common Rail", "3 500 ₽"],
    ["Автомобиль", "1 500 ₽"],
    ["Чистка форсунок", "Бесплатно", "При диагностике в нашем техцентре."],
  ] },
  { id: "repair", label: "Ремонт", items: [
    ["Форсунка Common Rail", "3 000 ₽", "Bosch, Siemens, Delphi, Denso и другие марки."],
    ["Механический ТНВД", "3 900 ₽"],
    ["ТНВД Common Rail", "6 000 ₽"],
  ] },
  { id: "exchange", label: "Восстановленные форсунки", items: [
    ["ГАЗель Cummins 2.8", "4 500 ₽", "Восстановлена с оригинальными запчастями."],
    ["Denso для Hyundai HD", "8 000 ₽", "HD 210, 120, 65 и 78 с двигателями D4GA и D6GA. С гарантией."],
    ["Hyundai HD Euro 3", "7 500 ₽", "HD 78, 72 и 65 с двигателями D4DD и D4AF. Оригинальные запчасти. С гарантией."],
    ["Bosch 0445120153", "7 000 ₽", "Оригинальные запчасти. С гарантией."],
    ["Denso 295050-1760", "12 000 ₽", "Артикул 1465A439. Отправляем транспортной компанией по России.", "При обмене — 10 000 ₽"],
  ] },
];

const drawPrices: Draw = (element, height, reduced) => {
  const groups = Array.from(element.querySelectorAll<HTMLElement>(".group"));
  const bounds = groups.map(group => group.getBoundingClientRect());
  const line = height * .38;
  const rack = element.querySelector<SVGElement>(".rack")!;
  const rect = rack.getBoundingClientRect();
  const slide = reduced ? 1 : limit((height-rect.top)/(height*.48+rect.height*.25));
  rack.style.setProperty("--slide", String(slide));
  const active = Math.max(0, bounds.filter(rect => rect.top <= line).length - 1);
  const links = element.querySelectorAll(".price-index a");
  links.forEach((link, index) => {
    if (active === index) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
  const start = bounds[0].top;
  const end = bounds[bounds.length - 1].bottom;
  const progress = reduced ? 1 : limit((line-start)/(end-start));
  element.style.setProperty("--read", String(progress));
};

function InjectorRack() {
  return (
    <svg className="rack" viewBox="0 0 760 254" aria-hidden="true">
      <rect x="0" y="58" width="760" height="156" fill="var(--red)"/>
      {Array.from({ length: 4 }, (_, index) => (
        <g key={index} transform={`translate(${58 + index*174} 239) rotate(-82) scale(.5)`}>
          <g className="sleeve" style={{ "--order": index } as React.CSSProperties}>
            <use href="#injector" x="-24" y="-220"/>
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Prices({ book, select }: Action & { select: () => void }) {
  const ref = useScene(drawPrices);
  return (
    <section id="prices" ref={ref} aria-labelledby="price-title">
      <div className="price-side">
        <h2 id="price-title">Услуги <br/>и цены</h2>
        <nav className="price-index" aria-label="Группы услуг">
          {services.map(({id,label}) => <a key={id} href={"#"+id}>{label}</a>)}
        </nav>
        {book}
      </div>
      <div className="price-groups">
        {services.map(({id,label,items}) => (
          <div id={id} key={id} className="group">
            {id === "exchange" && <InjectorRack/>}
            <h3>{label}</h3>
            {id === "exchange" && <p>Цена за одну форсунку. Для подбора назовите мастеру артикул или модель двигателя.</p>}
            {id === "testing" && <p>Если оставите на ремонт, за диагностику платить не придётся.</p>}
            <dl>{items.map(([name,price,details,exchange]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{price}</dd>
                {details && <dd className="description">{details}{exchange && <strong>{exchange}</strong>}</dd>}
              </div>
            ))}</dl>
            {id === "exchange" && <button className="select-part" onClick={select}>
              Подобрать форсунку
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>
            </button>}
          </div>
        ))}
      </div>
    </section>
  );
}

const benefits = [
  ["10+", "лет опыта", "Знаем дизельные системы", "Больше 10 лет сертифицированные специалисты РДТА проверяют и восстанавливают топливную аппаратуру. Работаем с легковыми авто, грузовиками, спецтехникой и сельхозтехникой."],
  ["от 4", "часов на ремонт", "Держим запчасти в наличии", "Для популярных моделей форсунок и ТНВД запчасти уже есть в техцентре. Ремонт занимает от четырёх часов. Срок для вашей детали уточнит мастер после проверки."],
  ["0 ₽", "за доставку", "Заберём и вернём детали", "В Московской и Рязанской областях курьер заберёт форсунки или ТНВД и привезёт их обратно после ремонта. Доставку в обе стороны оплачиваем мы."],
];

const drawWorkshop: Draw = (element, height, reduced) => {
  const rows = Array.from(element.querySelectorAll<HTMLElement>("article"));
  const metrics = rows.map(row => row.getBoundingClientRect());
  const line = (window.matchMedia("(max-width: 800px)").matches ? .71 : .5)*height;
  const centers = metrics.map(rect => rect.top + rect.height/2);
  const offset = limit((line-centers[0])/(centers[1]-centers[0])) +
    limit((line-centers[1])/(centers[2]-centers[1]));
  const index = Math.round(offset);
  const position = reduced ? index : Math.floor(offset)+ease((offset%1-.23)/.54);
  element.style.setProperty("--step", String(position));
  rows.forEach((row,i) => row.classList.toggle("current", index === i));
};

export function Workshop() {
  const ref = useScene(drawWorkshop);
  return (
    <section id="about" ref={ref} aria-label="О сервисе РДТА">
      <div className="meter" aria-hidden="true">
        <div className="dial">
          <svg viewBox="-310 -310 620 620" stroke="currentColor" fill="none">
            <TickRing count={150}/>
            <circle r="244" strokeWidth="4" stroke="#44474b"/>
            <circle r="244" strokeWidth="5" stroke="var(--red)" pathLength="1" className="reading"/>
            <g className="pointer" stroke="none" fill="var(--red)">
              <path d="M-12 -271L0 -246L12 -271Z"/>
              <circle cy="-244" r="10"/>
            </g>
          </svg>
          <div className="values">
            <div className="reel">
              {benefits.map(([value, unit]) => <div key={unit}><b>{value}</b>{unit}</div>)}
            </div>
          </div>
        </div>
      </div>
      <div className="facts">
        <h2>О сервисе</h2>
        {benefits.map(([,unit,title,description]) => (
          <article key={unit}><h3>{title}</h3><p>{description}</p></article>
        ))}
      </div>
    </section>
  );
}
