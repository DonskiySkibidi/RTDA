import Image from "next/image";
import { Link } from "@/shared/ui/link";
import { services, terms } from "../model/content";

export function Terms() {
  return (
    <section id="U" tabIndex={-1}>
      <div className="pricing">
        <h2>Услуги и цены</h2>
        <div className="group">
          <div className="terms">
            <p className="free">{terms.repair}</p>
            <p>{terms.refusal}</p>
          </div>
          <div className="rates">
            <h3>
              <span>Проверка на стенде</span>
              <span>По прайсу РДТА</span>
            </h3>
            {services.map(({ id, title, rate }) => (
              <p key={id}>
                <span>{title} Common Rail</span>
                <b>{rate}</b>
              </p>
            ))}
          </div>
        </div>
        <div className="terms">
          <p>{terms.timing}</p>
          <p>{terms.agreement}</p>
        </div>
        <div className="links">
          <Link href="#C" className="cta">
            Позвонить или написать
          </Link>
          <Link href="#M">Адреса на карте</Link>
        </div>
      </div>
      <div className="inspection" data-parallax="inspection">
        <Image
          src="/rtda/media/test.jpg"
          width={2560}
          height={1707}
          alt="Осмотр двигателя"
          unoptimized
        />
      </div>
    </section>
  );
}
