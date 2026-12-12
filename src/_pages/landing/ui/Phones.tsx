import { Link } from "@/shared/ui/link";
import { phones } from "../model/content";

export function Phones() {
  return (
    <div className="phones">
      {phones.map((phone) => (
        <Link key={phone} href={`tel:${phone.replace(/[ -]/g, "")}`}>
          {phone}
        </Link>
      ))}
    </div>
  );
}
