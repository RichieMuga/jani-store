import Billboard from "@/app/common/billboard";
import TopDeals from "@/app/common/banners/topDeals";
import RecommendedForYou from "@/app/common/banners/recommendedForYou";
import Explore from "@/app/common/banners/explorePopularCategories";
import PopularBrands from "@/app/common/banners/popularBrands";

export default function Home() {
  return (
    <>
      <Billboard />
      <TopDeals />
      <RecommendedForYou />
      <Explore />
      <PopularBrands />
    </>
  );
}
