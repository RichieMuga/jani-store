interface RatingBarProps {
  rating: number;
  percentage: number;
}

const RatingBar: React.FC<RatingBarProps> = ({ rating, percentage }) => (
  <div className="flex gap-4 items-center">
    <p className="text-lg w-4">{rating}</p>
    <div className="w-full bg-gray-200 h-2.5 mt-2 rounded-full">
      <div 
        className="bg-yellow-400 h-2.5 rounded-full" 
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
    <p className="text-lg w-12">{percentage}%</p>
  </div>
);

export default RatingBar
