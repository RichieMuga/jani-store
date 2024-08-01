interface GreenBtnProps {
  btnText: string;
  icon?: React.ReactNode;
  backgroundColor?: string;
  textColor:string;
}

export default function IconAndBtn({
  btnText,
  icon,
  backgroundColor,
  textColor
}: GreenBtnProps) {
  return (
    <button
      className={`shadow-md text-white px-4 py-2 w-11/12 md:w-6/12 rounded-sm flex items-center justify-center`}
      style={{background:`${backgroundColor}`, color:`${textColor}`}}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {btnText}
    </button>
  );
}
