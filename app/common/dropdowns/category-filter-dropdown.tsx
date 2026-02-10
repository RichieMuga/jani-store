"use client";

import * as React from "react";
import { Check, ChevronDown, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppDispatch, useAppSelector } from "@/lib/frontend/hooks/hook";
import {
  toggleDropdown,
  setCategory,
} from "@/lib/frontend/features/dropdowns/categoryFilterSlice";

const ECOMMERCE_CATEGORIES = [
  { id: "all", name: "All Categories", slug: "all" },
  { id: "electronics", name: "Electronics & Gadgets", slug: "electronics" },
  { id: "fashion-men", name: "Men's Fashion", slug: "fashion-men" },
  { id: "fashion-women", name: "Women's Fashion", slug: "fashion-women" },
  { id: "fashion-kids", name: "Kids' Fashion", slug: "fashion-kids" },
  { id: "footwear", name: "Footwear", slug: "footwear" },
  { id: "accessories", name: "Accessories", slug: "accessories" },
  { id: "home-living", name: "Home & Living", slug: "home-living" },
  { id: "furniture", name: "Furniture", slug: "furniture" },
  { id: "kitchen-dining", name: "Kitchen & Dining", slug: "kitchen-dining" },
  { id: "appliances", name: "Home Appliances", slug: "appliances" },
  { id: "beauty", name: "Beauty & Personal Care", slug: "beauty" },
  { id: "health", name: "Health & Wellness", slug: "health" },
  { id: "sports", name: "Sports & Outdoors", slug: "sports" },
  { id: "fitness", name: "Fitness & Gym", slug: "fitness" },
  { id: "toys", name: "Toys & Games", slug: "toys" },
  { id: "baby", name: "Baby Products", slug: "baby" },
  { id: "books", name: "Books & Stationery", slug: "books" },
  { id: "groceries", name: "Groceries & Food", slug: "groceries" },
  { id: "automotive", name: "Automotive", slug: "automotive" },
  { id: "tools", name: "Tools & Hardware", slug: "tools" },
  { id: "garden", name: "Garden & Outdoor", slug: "garden" },
  { id: "pet", name: "Pet Supplies", slug: "pet" },
  { id: "office", name: "Office & School Supplies", slug: "office" },
  { id: "industrial", name: "Industrial & Scientific", slug: "industrial" },
  { id: "music", name: "Musical Instruments", slug: "music" },
  { id: "arts", name: "Arts, Crafts & Sewing", slug: "arts" },
  { id: "software", name: "Software & Digital", slug: "software" },
  { id: "gaming", name: "Gaming & Consoles", slug: "gaming" },
  { id: "movies", name: "Movies & TV", slug: "movies" },
  { id: "luggage", name: "Luggage & Travel Gear", slug: "luggage" },
  { id: "jewelry", name: "Jewelry & Watches", slug: "jewelry" },
  { id: "handmade", name: "Handmade Products", slug: "handmade" },
  { id: "collectibles", name: "Collectibles & Fine Art", slug: "collectibles" },
  { id: "tshirts", name: "tshirts", slug: "tshirts" },
] as const;

interface CategoryFilterProps {
  onCategoryChange?: (categoryName: string, categoryId: string) => void;
  className?: string;
}

export default function CategoryFilter({
  onCategoryChange,
  className,
}: CategoryFilterProps) {
  const dispatch = useAppDispatch();
  const { isOpen, selectedCategory } = useAppSelector(
    (state) => state.category,
  );

  const [searchQuery, setSearchQuery] = React.useState("");

  const selected = ECOMMERCE_CATEGORIES.find((c) => c.id === selectedCategory);
  const filteredCategories = searchQuery
    ? ECOMMERCE_CATEGORIES.filter((cat) =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    : ECOMMERCE_CATEGORIES;

  // Pass name first (for URL), id second (for reference)
  const handleSelect = (categoryId: string, categoryName: string) => {
    dispatch(setCategory(categoryId));
    onCategoryChange?.(categoryName, categoryId);
    dispatch(toggleDropdown());
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(setCategory("all"));
    onCategoryChange?.("all", "all");
  };

  const displayText = selected?.name || "Filter";
  const isFilterActive = selectedCategory && selectedCategory !== "all";

  return (
    <Popover open={isOpen} onOpenChange={() => dispatch(toggleDropdown())}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-[180px] py-6 justify-between font-medium transition-all duration-200 border-2",
            isFilterActive
              ? "bg-primaryOrange border-[#F58E47] text-black hover:bg-gray-50 hover:text-black/90"
              : "bg-[#F58E47] border-[#F58E47] text-black hover:bg-[#F47E37] hover:border-[#F47E37]",
            className,
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <Tag className={cn("h-4 w-4", isFilterActive && "text-black")} />
            <span className="truncate">{displayText}</span>
          </span>
          <div className="flex items-center gap-1 flex-shrink-0">
            {isFilterActive && (
              <div
                onClick={handleClear}
                className={cn(
                  "mr-1 rounded-sm p-0.5 transition-opacity",
                  isFilterActive
                    ? "hover:bg-[#F58E47]/10 text-black"
                    : "hover:bg-white/20 text-white",
                )}
              >
                <X className="h-3 w-3" />
              </div>
            )}
            <ChevronDown
              className={cn(
                "h-4 w-4 opacity-70 transition-transform duration-200",
                isOpen && "rotate-180",
                isFilterActive ? "text-black/90" : "text-black",
              )}
            />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start">
        <Command>
          <CommandInput
            placeholder="Search categories..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList className="max-h-[400px]">
            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
              No category found.
            </CommandEmpty>
            <CommandGroup heading="Shop by Category">
              {filteredCategories.map((category) => (
                <CommandItem
                  key={category.id}
                  value={category.id}
                  onSelect={() => handleSelect(category.id, category.name)}
                  className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50"
                >
                  <span
                    className={cn(
                      "text-sm",
                      selectedCategory === category.id &&
                      "font-medium text-[#F58E47]",
                    )}
                  >
                    {category.name}
                  </span>
                  {selectedCategory === category.id && (
                    <Check className="h-4 w-4 text-[#F58E47]" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
