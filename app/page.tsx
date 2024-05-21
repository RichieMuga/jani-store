import Navbar from "@/app/components/navbars/navbar";
import Billboard from "@/app/components/billboard";
import TopDeals from "@/app/components/banners/topDeals";
import RecommendedForYou from "@/app/components/banners/recommendedForYou";

export default function Home() {
  return (
    <>
      <Navbar/> 
      <Billboard/>
      <TopDeals/>
      <RecommendedForYou/>
    </>
  );
}
