interface TextBoxInputProps {
  label: string;
  id: string;
  placeholder: string;
}

export default function TextBoxInput({ label, id, placeholder }: TextBoxInputProps) {
  return (
    <div className="w-full mb-4">
      <label className="block text-sm mb-1" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className="w-full px-3 py-2 text-sm border border-primaryGreen rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder={placeholder}
        rows={4}
      />
    </div>
  );
}

