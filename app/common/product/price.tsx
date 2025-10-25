interface PriceProps{
  price: number
}

export default function Price({price}: PriceProps){
  return(
    <section className="flex justify-between my-2 border-t-primaryGreen-2">
      <h4>Ksh <span className="font-semibold md:text-lg text-base">{price}</span></h4>
    </section>
  )
} 
