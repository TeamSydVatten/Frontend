import PageMeta from "@/components/TailAdminComponents/common/PageMeta";
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb";
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard";
import MunicipalityWaterUsageTable from "@/components/sydvatten/municipalities/MunicipalityUsageTable";
import TwoPercentGoal from "@/components/sydvatten/TwoPercentGoal";
import { LAKE_COLORS } from "@/utils/chart";
import { useState } from "react";
import LakeCard from "@/components/sydvatten/LakeCard";
import YearlyElectricityChart from "@/components/sydvatten/electricity/YearlyElectricityChart";
import EnergyPerM3Chart from "@/components/sydvatten/EnergyPerM3Chart";
import { facilityOptions } from "@/utils/facilityOptions";
import ClimateGoalsDemo from "@/components/sydvatten/ClimateGoalsDemo";
import WaterConsumptionChart from "@/components/sydvatten/WaterConsumptionChart";
import { municipalities } from "@/data/municipalities";
import SkaneFalt from "@/images/skane-falt.jpg";
import Lake from "@/images/lake.jpg"
import WaterUsagePic from "@/images/waterUsage.jpg"
import Windmill from "@/images/windmill.jpg"
const LAKES = [
  { id: "bolmen", title: "Bolmen", color: LAKE_COLORS.bolmen },
  { id: "ring", title: "Ringsjön", color: LAKE_COLORS.ringsjon },
  { id: "vomb", title: "Vombsjön", color: LAKE_COLORS.vomb },
] as const;

type LakeId = (typeof LAKES)[number]["id"];

const SECTIONS = [
  { id: "klimatmal", title: "Klimatmål", text: "...", image: SkaneFalt },
  { id: "vattenanvandning", title: "Vattenanvändning", text: "...", image: WaterUsagePic },
  { id: "vattentillgang", title: "Vattentillgång", text: "...", image:  Lake},
  { id: "energi", title: "Energi", text: "...", image: Windmill },
] as const;



const goTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/* ---------- Introduktion med innehållsförteckning ---------- */

function Intro() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white/90">
        Hållbarhet och vattenförsörjning
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-gray-500 dark:text-gray-400">
        Här samlas Sydvattens viktigaste nyckeltal: hur mycket vatten som
        levereras, hur det ser ut i vattentäkterna och hur mycket energi som
        går åt för att producera det. Välj ett område nedan för att hoppa dit.
      </p>

      <nav
        aria-label="Innehåll"
        className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(s.id)}
            className="group rounded-xl border border-gray-200 p-4 text-left transition hover:border-green-400 hover:bg-green-50/50 dark:border-gray-800 dark:hover:border-green-400/60 dark:hover:bg-white/5"
          >
            <span className="text-xs font-medium text-gray-400">0{i + 1}</span>
            <span className="mt-1 flex items-center justify-between text-sm font-semibold text-gray-900 dark:text-white/90">
              {s.title}
              <span
                aria-hidden
                className="text-gray-400 transition group-hover:translate-y-0.5 group-hover:text-green-400"
              >
                ↓
              </span>
            </span>
            <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
              {s.text}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Avsnitt ---------- */

type SectionProps = {
  id: string;
  title: string;
  text: string;
  image: string;
  children: React.ReactNode;
};

function Section({ id, title, text, image, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-24 space-y-2">
      <header
        className="relative overflow-hidden rounded-2xl bg-cover bg-center px-6 py-10 sm:py-14"
        style={{ backgroundImage: `url(${image})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

        <div className="relative">
          <div className="rounded-full bg-green-400" />
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-white/85 sm:text-base">
            {text}
          </p>
          
        </div>
      </header>
<div className="space-y-6">
            {children}
          </div>
      
    </section>
  );
}
const sectionOf = (id: (typeof SECTIONS)[number]["id"]) =>
  SECTIONS.find((s) => s.id === id)!;
/* ---------- Sidan ---------- */

const SustainabilityPage = () => {
  const [selected, setSelected] = useState<LakeId>("bolmen");
  const [waterMunicipality, setWaterMunicipality] = useState(
    municipalities[0].name
  );
  const lake = LAKES.find((l) => l.id === selected)!;

  return (
    <>
      <div className="nature-background" />
      <div>
        <PageMeta
          title="Översikt | Sydvatten"
          description="Översikt över Sydvattens viktigaste nyckeltal och hållbarhetsmål"
        />
        <PageBreadcrumb pageTitle="Översikt" />

        <div className="flex flex-col gap-10">
          <Intro />

          {/* Klimatmål */}
          <Section {...sectionOf("klimatmal")}>
            <ComponentCard
              title="Mål och utveckling"
              desc="Exempel på hur Sydvattens hållbarhetsmål kan visualiseras."
            >
              <ClimateGoalsDemo />
            </ComponentCard>
          </Section>

          {/* Vattenanvändning */}
          <Section {...sectionOf("vattenanvandning")}>
            <ComponentCard
              title="Vattenförbrukning över tid"
              desc="Hur mycket vatten som levererats till vald kommun, per dag, månad eller år, jämfört med samma period förra året."
            >
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <label
                  htmlFor="water-municipality"
                  className="text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Välj kommun:
                </label>
                <select
                  id="water-municipality"
                  value={waterMunicipality}
                  onChange={(e) => setWaterMunicipality(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm sm:w-64 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  {municipalities.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <WaterConsumptionChart municipality={waterMunicipality} />
            </ComponentCard>

            <TwoPercentGoal />
            <MunicipalityWaterUsageTable variant="compact" buttonVariant="nature" />
          </Section>

          {/* Vattentillgång */}
          <Section {...sectionOf("vattentillgang")}>
            <ComponentCard
              title="Sjönivåer, temperatur och nederbörd"
              desc="Utvecklingen av vattennivåer, temperatur och nederbörd i Sydvattens vattentäkter."
            >
              <div className="space-y-5">
                {/* Meny */}
                <div
                  role="tablist"
                  aria-label="Välj sjö"
                  className="inline-flex rounded-xl bg-gray-100 p-1 dark:bg-white/5"
                >
                  {LAKES.map((l) => {
                    const active = l.id === selected;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelected(l.id)}
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-white text-gray-900 shadow-sm dark:bg-gray-800 dark:text-white/90"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: l.color }}
                        />
                        {l.title}
                      </button>
                    );
                  })}
                </div>

                <LakeCard
                  lake={lake.id}
                  title={lake.title}
                  color={lake.color}
                  compact={true}
                />
              </div>
            </ComponentCard>
          </Section>

          {/* Energi */}
          <Section {...sectionOf("energi")}>
            <YearlyElectricityChart facilities={facilityOptions} />
            <EnergyPerM3Chart />
          </Section>
        </div>
      </div>
    </>
  );
};

export default SustainabilityPage;