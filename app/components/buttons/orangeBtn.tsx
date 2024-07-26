interface orangeBtnProps{
  btnText: string,
}

export default function OrangeBtn({btnText}:orangeBtnProps){
  return(
    <button className="bg-primaryOrange shadow-md md:w-3/12 text-white px-4 py-2 w-11/12 border-sm">{btnText}</button>
  ) 
}
