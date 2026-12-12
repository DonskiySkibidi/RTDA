import { services } from "../model/content";
import { Runtime } from "../client/Runtime";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Service } from "./Service";
import { Terms } from "./Terms";
import { Contact } from "./Contact";
import { Locations } from "./Locations";

export function Landing() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        {services.map((service) => (
          <Service key={service.id} service={service} />
        ))}
        <Terms />
        <Contact />
        <Locations />
      </main>
      <Runtime />
    </>
  );
}
