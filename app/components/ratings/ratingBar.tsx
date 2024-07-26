export interface RatingBarProps {
  rating: number;
  percentage: number;
}

export const RatingBar: React.FC<RatingBarProps> = ({ rating, percentage }) => (
  <div className="flex gap-4 items-center my-2">
    <p className="text-md w-4">{rating}</p>
    <div className="w-full bg-gray h-2.5 mt-2 rounded-full">
      <div 
        className="bg-primaryOrange h-2.5 rounded-full" 
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
    <p className="text-md w-12">{percentage}%</p>
  </div>
);
