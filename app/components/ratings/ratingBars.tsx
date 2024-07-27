import { RatingBarProps, RatingBar } from "@/app/components/ratings/ratingBar"

export interface RatingBarsProps {
  ratings: RatingBarProps[];
}

const RatingBars: React.FC<RatingBarsProps> = ({ ratings }) => (
  <div className="mt-4">
    <h3 className="font-semibold my-4">Reviews</h3>
    {ratings.map((rating, index) => (
      <RatingBar key={index} {...rating} />
    ))}
  </div>
);

export default RatingBars;
