interface InTheBoxProps {
  items: string[];
}

export default function InTheBox({ items }: InTheBoxProps) {
  return (
    <section className="text-sm md:text-md">
      <h4 className="font-semibold my-2">Whats in the box</h4>
      <ul className="list-disc mx-6">
        {
          items.map((item, index) => (
            <li key={index}>{item}</li>
          ))
        }
      </ul>
    </section>
  )
}
