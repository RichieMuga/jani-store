import React from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/frontend/hooks/hook';
import { toggleDropdown, setCategory } from '@/lib/frontend/features/dropdowns/reviewsSlice';

interface Category {
  name: string;
  href: string;
}

interface ReviewState {
  isOpen: boolean;
  reviewCategories: Category[];
  selectedCategory: string;
}

interface RootState {
  review: ReviewState;
}

export default function ReviewDropdown() {
  const { isOpen, reviewCategories, selectedCategory } = useAppSelector(
    (state: RootState) => state.review
  );
  const dispatch = useAppDispatch();

  const handleCategoryClick = (categoryName: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    dispatch(setCategory(categoryName));
  };

  return (
    <div className="relative inline-block text-left my-4">
      <button
        id="dropdownDefaultButton"
        onClick={() => dispatch(toggleDropdown())}
        className="text-black border-2 border-black bg-white hover:bg-primaryGreen hover:text-white font-medium rounded-lg text-xs px-5 py-2.5 text-center md:text-md inline-flex items-center"
        type="button"
      >
        {selectedCategory}
        <svg
          className="w-2.5 h-2.5 ms-3"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 10 6"
        >
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="m1 1 4 4 4-4"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute right-0 z-10 mt-2 bg-white divide-y divide-gray-100 rounded-lg shadow w-44">
          <ul className="py-2 text-sm text-gray-700" aria-labelledby="dropdownDefaultButton">
            {reviewCategories.map((category) => (
              <li key={category.name}>
                <a
                  href={category.href}
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={handleCategoryClick(category.name)}
                >
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
