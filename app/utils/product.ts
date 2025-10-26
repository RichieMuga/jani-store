import hp from "@/public/hp 1.jpg";
import hp2 from "@/public/hp2.jpg";
import hp3 from "@/public/hp3.jpg";
import hp4 from "@/public/hp4.jpg";

export const product = {
  id: 1,
  name: "HP ELITEBOOK 840 G5 INTEL CORE i7|8TH GEN|16GB RAM|256GB SSD|14 | DOS | TOUCH",
  category: "electronics",
  images: [hp, hp2, hp3, hp4],
  soldBy: "Jani Enteprises",
  shipsFrom: "Nairobi CBD",
  colors: {
    silver: {
      image: hp2,
    },
    red: {
      image: hp3,
    },
  },
  capacity: {
    "8gb": {
      isInStock: true,
      price: 1000,
    },
    "16gb": {
      isInStock: false,
      price: 4500,
    },
  },
  size: {
    dimensions: {
      length: 12.8,
      width: 9.2,
      height: 0.7
    },
    weight: "3.27 lbs"
  },
  display: "14",
  price: 30000,
  shippingDate: "14th Sep 2024",
  productDescription:
    "The EcoLite Pro is designed to elevate your computing experience with its powerful yet compact design. Equipped with an 8GB RAM and an Intel Core i5 processor, it delivers seamless multitasking capabilities, allowing you to switch between applications effortlessly. Whether you're working on complex projects or enjoying multimedia content, the EcoLite Pro ensures smooth operation and quick responsiveness. Its 15.6\" HD display enhances your viewing experience with clear, detailed images, making it ideal for both professional and leisure activities.\n\nCrafted with attention to detail, the EcoLite Pro combines functionality with aesthetics. The laptop's durable build quality guarantees longevity, ensuring it remains a reliable partner through the rigors of everyday use. Its slim profile and lightweight design offer unparalleled mobility, enabling you to take your work or entertainment wherever you go. The EcoLite Pro stands out in a sea of options, offering a balance of performance and convenience that sets it apart.\n\nUpgrade your technology needs with the EcoLite Pro. It's not just a laptop; it's a gateway to enhanced productivity and entertainment. With its robust specifications and sleek design, the EcoLite Pro is the perfect choice for those seeking a device that can handle demanding tasks while providing a comfortable and enjoyable user experience. Make the switch to the EcoLite Pro today and experience the future of portable computing.",
  productFeatures: [
    {
      feature: "RAM",
      specification: "8GB",
    },
    {
      feature: "Processor",
      specification: "Intel Core i5",
    },
    {
      feature: "Display",
      specification: '15.6" HD',
    },
  ],
  whatsInBox: ["Power Adapter", "USB Cable", "Quick Start Guide"],
  reviews: [
    {
      id: 3,
      type: "Review",
      author: "John Doe",
      datePublished: "2024-01-01",
      description: "Great laptop for daily use!",
      reviewBody:
        "The EcoLite Pro is fantastic. It's fast, reliable, and looks great too.",
      rating: 3,
    },
    {
      id: 1,
      type: "Review",
      author: "Jane Smith",
      datePublished: "2024-02-15",
      description: "Impressive performance!",
      reviewBody:
        "This laptop exceeded my expectations. It handles everything I throw at it without breaking a sweat.",
      rating: 5,
    },
  ],
  ratings: [
    {
      rating: 5,
      percentage: 65,
    },
    {
      rating: 4,
      percentage: 20,
    },
    {
      rating: 3,
      percentage: 10,
    },
    {
      rating: 2,
      percentage: 3,
    },
    {
      rating: 1,
      percentage: 2,
    },
  ],
};
