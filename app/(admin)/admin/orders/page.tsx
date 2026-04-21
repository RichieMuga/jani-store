import SearchFilterComponent from "@/app/common/search/searchFilter";
import OrderTab from "@/app/common/tabs/orderTab";
import AdminOrderDetailsCard from "@/app/common/cards/adminOrderDetailsCard";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import FilterOrderModal from "@/app/common/modals/filterOrderModal";

export default function OrderPage() {
  return (
    <section>
      <div>
        <SearchFilterComponent
          placeholder="Enter order number"
          filterModal={<FilterOrderModal />}
        />
      </div>
      <div>
        <OrderTab />
      </div>
      <div>
        <AdminOrderDetailsCard
          tag="pending"
          delivery_mode="Motorbike KCW 123X"
          orderId={"1"}
          ETA="20-1-2025"
          price="290"
          discount={false}
          accountEmail="richiemugambi4@gmail.com"
          accountName="Richie M."
          note={"Leave at office"}
          noOfItems={2}
        />
      </div>
      {/*Pagination*/}
      <div className="py-6">
        { /* <PaginationAdmin /> */}
      </div>
    </section>
  );
}
