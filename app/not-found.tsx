import { ButtonLink, MonumentWordmark } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="hero-backdrop relative overflow-hidden text-white">
      <div className="wrap-wide relative flex flex-col items-center pb-28 pt-14 text-center sm:pb-36 sm:pt-16">
        <MonumentWordmark align="center" className="text-[19vw] sm:text-[11rem] lg:text-[14rem]" />
        <p className="eyebrow-light rise mt-12 flex items-center gap-3" style={{ animationDelay: "140ms" }}>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-saffron" />
          404 · Page not found
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-saffron" />
        </p>
        <h1 className="rise mt-7 max-w-4xl text-[3.2rem] leading-[1.0] sm:text-7xl" style={{ animationDelay: "240ms" }}>
          We could not find that page
        </h1>
        <p className="rise mt-7 max-w-2xl text-lg leading-8 text-mist sm:text-xl sm:leading-9" style={{ animationDelay: "340ms" }}>
          It may have moved. Explore our services, or tell us what you were looking for and we will point you the right way.
        </p>
        <div className="rise mt-12 flex flex-wrap justify-center gap-4" style={{ animationDelay: "440ms" }}>
          <ButtonLink href="/services">Explore services</ButtonLink>
          <ButtonLink href="/contact" variant="light">Contact us</ButtonLink>
        </div>
      </div>
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
    </section>
  );
}
