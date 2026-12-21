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
import Lake from "@/images/lake.jpg";
import WaterUsagePic from "@/images/waterUsage.jpg";
import Windmill from "@/images/windmill.jpg";

const LAKES = [
  { id: "bolmen", title: "Bolmen", color: LAKE_COLORS.bolmen },
  { id: "ring", title: "Ringsjön", color: LAKE_COLORS.ringsjon },
  { id: "vomb", title: "Vombsjön", color: LAKE_COLORS.vomb },
] as const;

type LakeId = (typeof LAKES)[number]["id"];

const SECTIONS = [
  {
    id: "klimatmal",
    title: "Klimatmål",
    text: "Framsteg mot Sydvattens hållbarhetsmål.",
    image: SkaneFalt,
  },
  {
    id: "vattenanvandning",
    title: "Vattenanvändning",
    text: "Hur mycket vatten som levereras till kommunerna.",
    image: WaterUsagePic,
  },
  {
    id: "vattentillgang",
    title: "Vattentillgång",
    text: "Nivåer, temperatur och nederbörd i vattentäkterna.",
    image: Lake,
  },
  {
    id: "energi",
    title: "Energi",
    text: "Elanvändning och energi per producerad kubikmeter.",
    image: Windmill,
  },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const sectionOf = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;

const goTo = (id: string) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};

/* ---------- Introduktion ---------- */

function Intro() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 sm:p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white/90">
        Hållbarhet och vattenförsörjning
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
        Sydvattens viktigaste nyckeltal: vattnet som levereras, läget i
        vattentäkterna och energin som går åt för att producera det.
      </p>

      <nav
        aria-label="Hoppa till avsnitt"
        className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(s.id)}
            className="rounded-sm border-l-2 border-gray-200 py-1 pl-3 text-left transition-colors hover:border-green-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 dark:border-gray-700 dark:hover:border-green-400"
          >
            <span className="block text-sm font-semibold text-gray-900 dark:text-white/90">
              {s.title}
            </span>
            <span className="mt-0.5 block text-xs text-gray-600 dark:text-gray-400">
              {s.text}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Avsnitt med bildbanner ---------- */

type SectionProps = {
  id: SectionId;
  title: string;
  text: string;
  image: string;
  children: React.ReactNode;
};

function Section({ id, title, text, image, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4" aria-labelledby={`${id}-title`}>
      <header
        className="relative overflow-hidden rounded-2xl bg-cover bg-center px-6 py-8 sm:px-8 sm:py-12"
        style={{ backgroundImage: `url(${image})` }}
      >
        {/* Mörk toning så vit text alltid går att läsa */}
        <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10" />

        <div className="relative max-w-xl">
          <h2
            id={`${id}-title`}
            className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-white/90 sm:text-base">{text}</p>
        </div>
      </header>

      <div className="space-y-6">{children}</div>
    </section>
  );
}

/* ---------- Sidan ---------- */

const SustainabilityPage = () => {
  const [selected, setSelected] = useState<LakeId>("bolmen");
  const [waterMunicipality, setWaterMunicipality] = useState(municipalities[0].name);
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

        <div className="flex flex-col gap-12">
          <Intro />

          {/* Klimatmål: bannern förklarar redan, så kortet har ingen egen beskrivning */}
          <Section {...sectionOf("klimatmal")}>
            <ComponentCard title="Framsteg mot målen">
              <ClimateGoalsDemo />
            </ComponentCard>
          </Section>

          {/* Vattenanvändning */}
          <Section {...sectionOf("vattenanvandning")}>
            <ComponentCard
              title="Vattenförbrukning över tid"
              desc="Per dag, månad eller år, jämfört med samma period förra året."
            >
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <label
                  htmlFor="water-municipality"
                  className="text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Kommun
                </label>
                <select
                  id="water-municipality"
                  value={waterMunicipality}
                  onChange={(e) => setWaterMunicipality(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm focus-visible:outline-2 focus-visible:outline-green-600 sm:w-64 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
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
            <ComponentCard title="Nivå, temperatur och nederbörd">
              <div className="space-y-5">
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
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-green-600 ${
                          active
                            ? "bg-white text-gray-900 shadow-sm dark:bg-gray-800 dark:text-white/90"
                            : "text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                        }`}
                      >
                        <span
                          aria-hidden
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