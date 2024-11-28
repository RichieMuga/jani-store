interface greenOutlineBtnProps{
  btnText: string,
}

export default function GreenOutlineBtn({btnText}:greenOutlineBtnProps){
  return(
    <button className="bordergreenColorGlobal text-primaryGreen px-4 py-2 w-11/12 border-sm">{btnText}</button>
  ) 
}
