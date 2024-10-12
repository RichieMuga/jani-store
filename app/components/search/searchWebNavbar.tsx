import CategoryFilter from "@/app/components/dropdowns/category-filter-dropdown" 

export default function SearchWebNavbar(){
  return(
    <>
      {/* Search component */}
      <div className="h-px bg-gray"/>
      <div className="flex justify-center py-2">
        <div className="flex">
          <CategoryFilter/>
          <input
            type="text"
            placeholder="Search for products..."
            className="w-11/12 border-2 border-primaryGreen rounded-s-md p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          />
          <button className="bg-primaryGreen text-white p-3 rounded-e-md" >Search</button>
        </div>
      </div>
    </>
  )
}
