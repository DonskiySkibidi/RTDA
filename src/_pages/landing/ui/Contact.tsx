import Image from "next/image";
import { Link } from "@/shared/ui/link";
import { services } from "../model/content";
import { Phones } from "./Phones";

export function Contact() {
  return (
    <section id="C" tabIndex={-1}>
      <div className="back" data-parallax="road">
        <Image src="/rtda/media/road.jpg" width={2560} height={1707} alt="" unoptimized />
      </div>
      <div className="heading">
        <h2>До поездки</h2>
        <p className="serif">Позвоните или напишите мастеру</p>
      </div>
      <div className="questions">
        {services.map(({ question }) => (
          <article key={question.id} id={question.id} tabIndex={-1}>
            <h3>{question.title}</h3>
            <p>{question.text}</p>
          </article>
        ))}
        <p className="detail">Назовите модель и нужный адрес. Уточните время приёма до поездки.</p>
        <Phones />
        <div className="links">
          <Link href="#M">Адреса на карте</Link>
          <Link href="#U">Вернуться к условиям</Link>
        </div>
      </div>
    </section>
  );
}
