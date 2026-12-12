import { Link } from "@/shared/ui/link";

export function Header() {
  return (
    <>
      <Link className="skip" href="#I">
        К услугам
      </Link>
      <header id="N">
        <Link className="logo" href="#H" aria-label="РДТА, к началу">
          РДТА
        </Link>
        <Link className="short" href="#C">
          Связаться
        </Link>
        <div className="break" aria-hidden="true" />
        <nav aria-label="Разделы">
          <Link href="#I">Форсунки</Link>
          <Link href="#P">ТНВД</Link>
          <Link href="#U">Условия</Link>
          <Link href="#M">На карте</Link>
          <Link href="#C">Связаться</Link>
        </nav>
      </header>
    </>
  );
}
