"use client";

import { useRef, useState } from "react";
import Instrument from "./instrument";
import { Pump, Prices, Workshop } from "./services";
import "./services.css";

const phones = ["+7 999 901-10-94", "+7 916 518-25-72"];
const centres = [
  ["Емельяново", "Орехово-Зуевский округ, д. Емельяново, 23А", "38.926561,55.754603"],
  ["Воскресенск", "ул. Путепровод, 2", "38.684474,55.340466"],
  ["Рязань", "М-5 «Урал», 185-й км, с2А/4", "39.63889,54.645874"],
];
const headings = {
  call: "Запись на диагностику",
  select: "Подбор форсунки",
  centres: "Наши техцентры",
  menu: "Меню",
  image: "Фотографии деталей",
};
type Panel = keyof typeof headings;

const paths = {
  phone: "M5.2 3h3.1l2.2 5.3-2.4 2.2a15 15 0 0 0 5.4 5.4l2.2-2.4 5.3 2.2v3.1a2.1 2.1 0 0 1-2.3 2.2C10.7 20 4 13.3 3 5.3A2.1 2.1 0 0 1 5.2 3Z",
  up: "M5 19 19 5M5 5h14v14",
  down: "M12 3v18m-7-7 7 7 7-7",
  pin: "M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z",
  close: "M5 5l14 14m0-14L5 19",
  menu: "M2 8h20M2 16h20",
  chevron: "m5 9 7 7 7-7",
};
function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function Logo() {
  return (
    <a className="brand" href="#home" aria-label="РДТА — Ремонт дизельной топливной аппаратуры">
      <svg viewBox="0 0 161 40" width="161" height="40" fill="currentColor" aria-hidden="true">
        <path fill="var(--red)" d="M0 36 11 4h7L7 36zm11 0L22 4h7L18 36zm11 0L33 4h7L29 36z"/>
        <g transform="skewX(-19) translate(12 0)" fillRule="evenodd">
          <path d="M34 4H54Q63 4 63 13V18Q63 26 54 26H44V36H34ZM44 12V18H51Q53 18 53 16V14Q53 12 51 12Z"/>
          <path d="M61 28C65 24 66 19 66 4H93V28H96V40H87V36H68V40H59V28ZM72 28H83V12H75Q75 22 72 28Z"/>
          <path d="M95 4H124V12H115V36H105V12H95Z"/>
          <path d="M116 36 127 4H142L154 36H143L141 30H129L127 36ZM131 23H139L135 11Z"/>
        </g>
      </svg>
      <span>Ремонт дизельной<br/>топливной аппаратуры</span>
    </a>
  );
}

export default function Landing() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>("call");
  function open(next: Panel) {
    setPanel(next);
    if (!dialog.current?.open) dialog.current?.showModal();
    else dialog.current.querySelector("button")?.focus();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  const navigation = [
    ["diagnostics", "Форсунки"], ["pump", "ТНВД"], ["prices", "Цены"],
    ["about", "О сервисе"], ["contacts", "Техцентры"],
  ].map(([id, label]) => (
    <a key={id} href={"#" + id} onClick={() => dialog.current?.close()}>{label}</a>
  ));
  const addresses = centres.map(([city, address, point]) => (
    <a key={city} className="row" href={`https://yandex.ru/maps/?ll=${point}&z=17&pt=${point},pm2rdm`} target="_blank" rel="noreferrer">
      <span>{city}<small>{address}</small></span><Icon name="up"/>
    </a>
  ));
  const calls = phones.map(phone => (
    <a className="row" href={"tel:" + phone.replace(/[ -]/g, "")} key={phone}>{phone}<Icon name="phone"/></a>
  ));
  const book = (
    <a className="book" href="tel:+79999011094" aria-haspopup="dialog" onClick={event => {
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      open("call");
    }}>
      Записаться на диагностику<Icon name="up"/>
    </a>
  );

  return (
    <main id="home">
      <div className="opening">
      <section className="intro" aria-labelledby="headline">
        <header>
          <Logo />
          <nav>{navigation}</nav>
          <button className="phone" onClick={() => open("call")} aria-label="Выбрать номер для звонка">
            <Icon name="phone"/><span>{phones[0]}</span><Icon name="chevron"/>
          </button>
          <button className="toggle" aria-label="Меню" onClick={() => open("menu")}><Icon name="menu"/></button>
        </header>
        <div className="copy">
          <button className="location" onClick={() => open("centres")}>
            <Icon name="pin"/>Московская и Рязанская области
          </button>
          <h1 id="headline">Ремонт <br/>форсунок <br/>и ТНВД</h1>
          <p>Диагностика и ремонт дизельной топливной аппаратуры для легковых авто, грузовиков и спецтехники.</p>
          {book}
        </div>
        <a className="next" href="#diagnostics" aria-label="Перейти к диагностике"><span><Icon name="down"/></span>Как проходит диагностика</a>
        <button className="credit" onClick={() => open("image")} aria-label="О фото форсунки Bosch Common Rail">
          <span>Форсунка<strong>Bosch Common Rail</strong></span><i>i</i>
        </button>
      </section>
      <Instrument />
      <section id="diagnostics" className="diagnostics" aria-labelledby="proof" tabIndex={-1}>
        <div className="copy">
          <h2 id="proof">Диагностика <br/>на стенде</h2>
          <p>Проверим каждую форсунку Common Rail на стенде Bosch или Delphi. По результатам назовём точную стоимость ремонта.</p>
          <div className="price"><strong>500 ₽</strong> за форсунку</div>
          <p className="terms">Если оставите на ремонт, диагностика бесплатна.</p>
          {book}
        </div>
      </section>
      </div>
      <Pump book={book} credit={() => open("image")} />
      <Prices book={book} select={() => open("select")} />
      <Workshop />
      <section id="contacts" aria-labelledby="contacts-title">
        <div>
          <h2 id="contacts-title">Техцентры</h2>
          <p>Позвоните, чтобы записаться или договориться о курьерской доставке.</p>
          <div className="contact-phones">{calls}</div>
        </div>
        <div className="addresses">
          <p><Icon name="pin"/>Открыть в Яндекс Картах</p>
          {addresses}
        </div>
      </section>
      <footer>
        <Logo/>
        <button onClick={() => open("image")}>Фотографии деталей</button>
        <a href="#home">Наверх<Icon name="down"/></a>
      </footer>
      <dialog ref={dialog} aria-labelledby="panel-title" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="sheet">
          <button aria-label="Закрыть" className="close" onClick={() => dialog.current?.close()}><Icon name="close"/></button>
          <h2 id="panel-title">{headings[panel]}</h2>
          {panel === "menu" && <nav>{navigation}</nav>}
          {panel === "image" && <>
            <p><a href="https://commons.wikimedia.org/wiki/File:Bosch_common_rail_injector.JPG" target="_blank" rel="noreferrer">Форсунка Bosch Common Rail</a> и <a href="https://commons.wikimedia.org/wiki/File:Dist_pump_EDC.JPG" target="_blank" rel="noreferrer">распределительный ТНВД Bosch VP44</a>.</p>
            <p>Автор обеих фотографий — Panoha, Wikimedia Commons. Оригиналы и оформление (обтравка, поворот и тоновая коррекция) доступны по лицензии <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>.</p>
            <p>Анимации показывают работу деталей схематично. Они не отображают результаты диагностики.</p>
          </>}
          {panel === "call" && <p>Позвоните по любому номеру, чтобы выбрать техцентр и время визита.</p>}
          {panel === "select" && <p>Назовите мастеру артикул форсунки или модель двигателя. По телефону можно уточнить совместимость, наличие и условия обмена.</p>}
          {panel === "centres" && addresses}
          {panel === "call" || panel === "select" ? <>
            {calls}
            <button className="all" onClick={() => open("centres")}>Адреса техцентров<Icon name="up"/></button>
          </> : panel !== "image" && book}
        </div>
      </dialog>
    </main>
  );
}
