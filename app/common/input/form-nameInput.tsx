interface NameInputProps {
  label: string;
  id: string;
  placeholder: string;
}

export default function NameInput({ label, id, placeholder }: NameInputProps) {
  return (
    <div className="w-full sm:w-1/2 px-2 mb-4">
      <label className="block text-sm mb-1" htmlFor={id}>
        {label} <span className="text-red">*</span>
      </label>
      <input
        id={id}
        type="text"
        className="w-full px-3 py-2 text-sm border border-primaryGreen rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder={placeholder}
      />
    </div>
  );
}

