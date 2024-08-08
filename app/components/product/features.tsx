"use client"
interface ProductFeature {
  feature: string;
  specification: string;
}

interface ProductTableProps {
  productFeatures: ProductFeature[];
}
export default function ProductFeatures({ productFeatures }: ProductTableProps) {
  return (
  <section className="my-6 text-sm md:text-md">
  <h4 className="font-semibold" >Product Features</h4>
  <div className="flex justify-center items-center my-4">
      <table className="bg-[#5B5B5B] text-white border-collapse w-4/5 max-w-2xl">
        <thead>
          <tr>
            <th className="border border-white p-3 text-left bg-[#4a4a4a]">Feature</th>
            <th className="border border-white p-3 text-left bg-[#4a4a4a]">Specification</th>
          </tr>
        </thead>
        <tbody>
          {productFeatures.map((item, index) => (
            <tr key={index}>
              <td className="border border-white p-3">{item.feature}</td>
              <td className="border border-white p-3">{item.specification}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </section>
  );
};
