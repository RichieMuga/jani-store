interface PriceProps{
  price: number
}

export default function Price({price}: PriceProps){
  return(
    <section className="flex justify-between mt-8 border-t-primaryGreen-2">
      <h4>Ksh <span className="font-semibold">{price}</span></h4>
      <p className="font-semibold">Buy now</p>
    </section>
  )
} 
