interface orangeBtnProps{
  btnText: string,
  onClick?: () => void
  disabled?: boolean
}

export default function OrangeBtn({btnText, onClick, disabled = false }:orangeBtnProps){
  return(
    <button
      onClick={onClick}
      disabled={disabled}
      className="bg-primaryOrange shadow-md text-white px-4 py-2 w-11/12 border-md sm:w-6/12">
      {btnText}
    </button>
  ) 
}
