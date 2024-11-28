interface InTheBoxProps {
  items: string[];
}

export default function InTheBox({ items }: InTheBoxProps) {
  return (
    <section>
      <h4 className="font-semibold my-2 text-md">Whats in the box</h4>
      <ul className="list-disc mx-6 text-sm md:text-md">
        {
          items.map((item, index) => (
            <li key={index}>{item}</li>
          ))
        }
      </ul>
    </section>
  )
}
