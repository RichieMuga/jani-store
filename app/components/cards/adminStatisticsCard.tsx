import { ReactNode } from "react";
import { FiMoreHorizontal } from "react-icons/fi";
import { FaArrowUp } from "react-icons/fa";
// import { FaArrowDown } from "react-icons/fa6";

type AdminCardProps = {
  title: string;
  icon: ReactNode;
  figure: number | Float64Array;
  figureName: string;
  percentage: number | "No comment";
};

export default function AdminStatsCard({
  title,
  icon,
  figure,
  figureName,
  percentage,
}: AdminCardProps) {
  return (
    <div className="border py-2 px-4 border-primaryGreen flex flex-col justify-between gap-8 my-6 shadow-md">
      {/*Title and more button*/}
      <div className="flex flex-row justify-between">
        <div className="flex text-lg">
          <span className="mt-1 mr-2 text-primaryGreen">{icon}</span>
          <h4 className="text-primaryGreen">{title}</h4>
        </div>
        <div>
          <FiMoreHorizontal className="mt-1" />
        </div>
      </div>
      {/*Figure in terms of ksh or people here*/}
      <div className="flex flex-row gap-2">
        <span>{figure}</span>
        <span>{figureName}</span>
      </div>
      {/*Percentage and comment*/}
      <div className="flex text-sm justify-between">
        <div className="flex">
        <span className="mr-1">{<FaArrowUp className="text-primaryGreen"/>}</span>
        <span>{percentage}%</span>
        </div>
        <p className="ml-2 text-darkGray">More than last month</p>
      </div>
    </div>
  );
}
