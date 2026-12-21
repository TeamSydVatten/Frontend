import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";

import { navItems } from "@/layout/navItems";

export default function Startsida() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const label = (key: string | undefined, fallback: string) =>
    key
      ? t(`sidebar.items.${key}`, { defaultValue: fallback })
      : fallback;

  const groups = navItems.filter(
    (group) => group.path || group.subItems?.length
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="border-b border-gray-200 pb-5 dark:border-gray-800">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-green-700 dark:text-green-400">
            SYDVATTEN
          </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-800 dark:text-white">
          Hållbarhetsdashboard
        </h1>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Utforska verksamhetens data och uppföljning.
        </p>
      </section>

      {/* Navigation */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {groups.map((group) => {
          const items = [
            ...(group.path
              ? [
                  {
                    path: group.path,
                    name: group.name,
                    key: group.key,
                  },
                ]
              : []),
            ...(group.subItems ?? []),
          ];

          return (
            <section
              key={group.key ?? group.name}
              className="min-w-0"
            >
              {/* Category heading */}
              <div className="mb-3 flex items-center gap-2 border-b border-gray-200 pb-2.5 dark:border-gray-800">
                {group.icon && (
                  <span className="text-base text-green-700 dark:text-green-400">
                    {group.icon}
                  </span>
                )}

                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {label(group.key, group.name)}
                </h2>
              </div>

              {/* Navigation links */}
              <div className="space-y-1">
                {items.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="group flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left transition-colors hover:bg-green-50 dark:hover:bg-green-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                  >
                    <span className="text-sm font-medium text-gray-700 transition-colors group-hover:text-green-800 dark:text-gray-300 dark:group-hover:text-green-400">
                      {label(item.key, item.name)}
                    </span>

                    <ArrowRight
                      size={15}
                      className="shrink-0 text-gray-300 transition-all group-hover:translate-x-1 group-hover:text-green-700 dark:text-gray-600 dark:group-hover:text-green-400"
                    />
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}