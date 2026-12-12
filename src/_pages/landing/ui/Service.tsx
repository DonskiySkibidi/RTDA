import Image from "next/image";
import { Link } from "@/shared/ui/link";
import type { services } from "../model/content";

export function Service({ service }: { service: (typeof services)[number] }) {
  const { id, image, alt, category, title, description, prompt, advice, other, question, note } =
    service;
  return (
    <section className="case" id={id} tabIndex={-1}>
      <div className="back" data-parallax="service">
        <Image src={`/rtda/media/${image}`} width={1586} height={992} alt={alt} unoptimized />
      </div>
      <div className="copy">
        <div>
          <p className="eyebrow">{category}</p>
          <h2>{title}</h2>
          <p>{description}</p>
          <div className="links">
            <Link href="#U">Условия и цены</Link>
            <Link href={other.href}>{other.label}</Link>
          </div>
        </div>
        <div>
          <p className="serif">{prompt}</p>
          <p>{advice}</p>
          <Link className="ask" href={`#${question.id}`}>
            Позвонить или написать
          </Link>
          <p className="detail">{note}</p>
        </div>
      </div>
    </section>
  );
}
