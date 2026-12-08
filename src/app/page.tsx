import React from "react";
import { ArchitecturalHeader } from "@/components/ArchitecturalHeader";
import { ArchitecturalFooter } from "@/components/ArchitecturalFooter";
import { ViewportGuides } from "@/components/BlueprintReticles";
import { AtmosphericHeroSection } from "@/components/landing/AtmosphericHeroSection";
import { PipelineBlueprintSection } from "@/components/landing/PipelineBlueprintSection";
import { EditorialShowcaseSection } from "@/components/landing/EditorialShowcaseSection";
import { ArchitectureRevealSection } from "@/components/landing/ArchitectureRevealSection";
import { ClosingCtaSection } from "@/components/landing/ClosingCtaSection";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#0D0D0E] text-white">
      <ViewportGuides />
      <ArchitecturalHeader variant="landing" />
      <main>
        <AtmosphericHeroSection />
        <PipelineBlueprintSection />
        <EditorialShowcaseSection />
        <ArchitectureRevealSection />
        <ClosingCtaSection />
      </main>
      <ArchitecturalFooter />
    </div>
  );
}
