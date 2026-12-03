import type { IconBaseProps } from "react-icons/lib";

interface ComponentCardProps {
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  icon?: React.ElementType;
  className?: string;
  desc?: string;
  variant?: "default" | "nature";
}

const ComponentCard: React.FC<ComponentCardProps> = ({
  title,
  icon: Icon,
  children,
  icon,
  className = "",
  desc = "",
  variant = "default",
}) => {
  const variants = {
    default: {
      card: "border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
      title: "text-gray-800 dark:text-white/90",
      desc: "text-gray-500 dark:text-gray-400",
      body: "border-gray-100 dark:border-gray-800",
    },
    nature: {
      card: "border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/30",
      title: "text-green-900 dark:text-green-100",
      desc: "text-green-800/70 dark:text-green-300/70",
      body: "border-green-200 dark:border-green-900/50",
    },
  };

  const style = variants[variant];

  return (
    <div
      className={`rounded-2xl border ${style.card} ${className}`}
    >
      {/* Card Header */}
      <div className="px-6 py-5">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={20}/>}
          <h3 className={`text-base font-medium ${style.title}`}>
            {title}
          </h3>
        </div>

        {desc && (
          <p className={`mt-1 text-sm ${style.desc}`}>
            {desc}
          </p>
        )}
      </div>

      <div className={`border-t p-4 sm:p-6 ${style.body}`}>
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
};

export default ComponentCard;