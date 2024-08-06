interface PaymentInputProps {
  label: string;
  id: string;
  placeholder: string;
}

export default function PaymentInput({label,id,placeholder}: PaymentInputProps) {
  return (
    <div>
      <label className="block text-sm mb-1 flex justify-between" htmlFor={id}>
        <span className="font-semibold">{label}</span>
        <p>Required</p>
      </label>
      <input
        id={id}
        type="text"
        className="w-full px-3 py-2 text-sm border border-primaryGreen focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:font-semibold"
        placeholder={placeholder}
      />
    </div>
  );
}
