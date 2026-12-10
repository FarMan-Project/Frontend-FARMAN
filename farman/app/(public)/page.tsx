import { Hero } from "@/components/landing/Hero";
import { Problems } from "@/components/landing/Problems";
import { Benefits } from "@/components/landing/Benefits";
import { Steps } from "@/components/landing/Steps";
import { Preview } from "@/components/landing/Preview";
import { UseCases } from "@/components/landing/UseCases";
import { FinalCta } from "@/components/landing/FinalCta";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Problems />
      <Benefits />
      <Steps />
      <Preview />
      <UseCases />
      <FinalCta />
    </>
  );
}
