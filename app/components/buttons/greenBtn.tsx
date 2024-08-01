interface greenBtnProps{
  btnText: string,
}

export default function GreenBtn({btnText}:greenBtnProps){
  return(
    <button className="bg-primaryGreen shadow-md text-white px-4 py-2 w-11/12 md:w-6/12 border-sm">{btnText}</button>
  ) 
}
