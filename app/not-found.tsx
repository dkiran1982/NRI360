import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="wrap py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-bold">We could not find that page</h1>
      <p className="mt-3 text-muted">It may have moved. Try our services or get in touch.</p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/services">Services</ButtonLink>
        <ButtonLink href="/contact" variant="outline">Contact</ButtonLink>
      </div>
    </section>
  );
}
