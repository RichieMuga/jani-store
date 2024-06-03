import Image from "next/image"

type ProductCardColorProps = {
  image:any,
  colorText:string
}

export default function ProductCardColor({image,colorText}: ProductCardColorProps){
  return(
    <div className="border border-primaryGreen rounded-md p-4 flex flex-col justify-center mt-6">
      <Image className="w-16 h-16 object-cover rounded" src={image} alt="image colors"/>
      <div className="border border-primaryGreen"/>
      <p className="p-2">{colorText}</p>
    </div>
  )
}
