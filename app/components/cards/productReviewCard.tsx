import { loopReviews } from "@/app/utils/carouselDimensions";

export interface ReviewCardProps{
  rating: number;
  name:string;
  review:string;
}

export default function ReviewCard({rating, name, review}:ReviewCardProps){
  return(
    <section className="my-4 border-2 p-4 border-primaryGreen shadow-md">
      <div className="flex justify-between">
        {/* Rating */}
        <div>{loopReviews(rating)}</div>
        {/* Name */}
        <h4 className="text-primaryGreen">{name}</h4>
      </div>
      <p>{review}</p>
    </section>
  )
}
