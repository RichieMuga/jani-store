import Navbar from "@/app/components/navbars/navbar";
import Billboard from "@/app/components/billboard";
import TopDeals from "@/app/components/banners/topDeals";

export default function Home() {
  return (
    <>
      <Navbar/> 
      <Billboard/>
      <TopDeals/>
    </>
  );
}
