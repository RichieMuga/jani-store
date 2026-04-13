import { ReactNode } from "react";
import { FiMoreHorizontal } from "react-icons/fi";
import { FaArrowUp, FaArrowDown } from "react-icons/fa";

type AdminCardProps = {
  title: string;
  icon: ReactNode;
  figure: number | string;
  figureName: string;
  percentage: number | "No comment";
  loading?: boolean;
};

export default function AdminStatsCard({
  title,
  icon,
  figure,
  figureName,
  percentage,
  loading = false,
}: AdminCardProps) {
  return (
    <div className="border py-2 px-4 border-primaryGreen flex flex-col justify-between gap-8 my-6 shadow-md">
      {/* Title and more button */}
      <div className="flex flex-row justify-between">
        <div className="flex text-lg">
          <span className="mt-1 mr-2 text-primaryGreen">{icon}</span>
          <h4 className="text-primaryGreen">{title}</h4>
        </div>
        <div>
          <FiMoreHorizontal className="mt-1" />
        </div>
      </div>

      {/* Figure */}
      <div className="flex flex-row gap-2">
        {loading ? (
          <span className="text-gray-400 animate-pulse">Loading...</span>
        ) : (
          <>
            <span>
              {typeof figure === "number" ? figure.toLocaleString() : figure}
            </span>
            <span>{figureName}</span>
          </>
        )}
      </div>

      {/* Percentage and comment */}
      <div className="flex text-sm justify-between">
        {loading || percentage === "No comment" ? (
          <span className="text-gray-400">—</span>
        ) : (
          <>
            <div className="flex items-center">
              <span className="mr-1">
                {typeof percentage === "number" && percentage > 0 ? (
                  <FaArrowUp className="text-primaryGreen" />
                ) : typeof percentage === "number" && percentage < 0 ? (
                  <FaArrowDown className="text-red-500" />
                ) : (
                  <span className="text-gray-400">―</span>
                )}
              </span>
              <span>{Math.abs(percentage as number)}%</span>
            </div>
            <p className="ml-2 text-darkGray">
              {typeof percentage === "number" && percentage > 0
                ? "More than last month"
                : typeof percentage === "number" && percentage < 0
                  ? "Less than last month"
                  : "No change from last month"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
