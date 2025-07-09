import { IoClose } from "react-icons/io5";
import { toggleFilterModal } from "@/app/lib/features/modals/filterModalSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/app/lib/store";

export default function FilterOrderModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector(
    (state: RootState) => state.filterModal.isModalOpen,
  );
  const handleClose = () => {
    dispatch(toggleFilterModal());
  };
  return (
    <div>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={handleClose}
        />
      )}

      {/* Bottom Filter Modal */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Filter Orders</h2>
          <button onClick={handleClose}>
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Empty Content Area */}
        <div className="p-8 text-center text-gray-500">
          <p>Filter content will go here...</p>
        </div>
      </div>
    </div>
  );
}
