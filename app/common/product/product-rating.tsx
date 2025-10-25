import RatingBars from "../ratings/ratingBars"
import { RatingBarsProps } from "../ratings/ratingBars"

export default function Rating({ratings}: RatingBarsProps) {
  return (
    <section className="text-sm md:text-md">
      <RatingBars ratings={ratings} />
    </section>
  )
}

{/*0721488597*/}
