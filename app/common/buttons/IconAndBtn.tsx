interface IconAndBtnProps {
  btnText: string;
  icon?: React.ReactNode;
  backgroundColor?: string;
  textColor: string;
  onClick?: () => void;
  disabled?: boolean;
}

export default function IconAndBtn({
  btnText,
  icon,
  backgroundColor,
  textColor,
  disabled = false,
  onClick
}: IconAndBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled = {disabled}
      className={`shadow-md text-white px-4 py-2 w-11/12 md:w-6/12 rounded-sm flex items-center justify-center hover:opacity-90 transition-opacity`}
      style={{ background: `${backgroundColor}`, color: `${textColor}` }}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {btnText}
    </button>
  );
}
