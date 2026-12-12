import Image from "next/image";
import { Link } from "@/shared/ui/link";
import { points } from "../model/content";
import { Phones } from "./Phones";

function Places({ pins = false }: { pins?: boolean }) {
  return points.map(({ number, town, street, lon, lat, left, top }) => {
    const coords = `${lon}%2C${lat}`;
    return (
      <Link
        key={number}
        id={(pins ? "B" : "A") + number}
        className={pins ? "pin" : "place"}
        style={pins ? { left, top } : undefined}
        href={`https://yandex.ru/maps/?ll=${coords}&z=17&pt=${coords}%2Cpm2rdm`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${number} ${town}, ${street}. Открыть в Яндекс Картах в новой вкладке`}
      >
        {pins ? (
          <>
            <b>{number}</b>
            <span>{town}</span>
          </>
        ) : (
          <>
            <span className="eyebrow">{number}</span>
            <strong>{town}</strong>
            <span>На карте</span>
            <small>{street}</small>
          </>
        )}
      </Link>
    );
  });
}

export function Locations() {
  return (
    <section id="M" tabIndex={-1}>
      <div className="addresses">
        <h2>Мы на карте</h2>
        <p>
          Перед поездкой подтвердите адрес, въезд и приём вашей техники. Список и метки открывают
          Яндекс Карты.
        </p>
        <div id="list">
          <Places />
        </div>
        <Phones />
        <div className="links">
          <Link href="#C">Что спросить</Link>
          <Link href="#H">К началу</Link>
        </div>
      </div>
      <div className="geo">
        <Image
          className="back"
          src="/rtda/media/map.jpg"
          width={1134}
          height={1350}
          alt="Схема расположения трёх адресов"
          unoptimized
        />
        <small className="credit">OpenFreeMap · © OpenMapTiles · © OpenStreetMap</small>
        <Places pins />
      </div>
    </section>
  );
}
