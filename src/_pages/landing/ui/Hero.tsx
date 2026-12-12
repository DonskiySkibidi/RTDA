import Image from "next/image";
import { Link } from "@/shared/ui/link";

export function Hero() {
  return (
    <section id="H" tabIndex={-1}>
      <div className="frame" data-parallax="hero">
        <Image src="/rtda/media/sun.jpg" width={2560} height={1707} alt="" unoptimized preload />
      </div>
      <h1>
        <span>Дизельный</span> <span>сервис</span>
      </h1>
      <div className="intro">
        <p className="serif">Ремонт форсунок и ТНВД Common Rail</p>
        <p>Диагностика на стенде до согласования ремонта</p>
        <Link href="#I">Смотреть услуги</Link>
      </div>
    </section>
  );
}
