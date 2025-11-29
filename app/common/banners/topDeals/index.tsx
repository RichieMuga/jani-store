import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground"
import ProductCard from "@/app/common/cards/productCard"
import { ClientCarousel } from "@/app/common/carousels/clientCarousel"

type ProductImage = {
  id: string
  imageUrl: string
  isCover: boolean
  orderIndex: number
}

type Product = {
  id: string
  productName: string
  price: string
  description: string
  stockQuantity: number
  images: ProductImage[]
  category: {
    slug: string
  }
  brand?: {
    name: string
  } | null
  _count: {
    orderItems: number
  }
}

type ApiResponse = {
  success: boolean
  data: Product[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

async function getProducts(): Promise<Product[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
    
    // ISR - Revalidate every 60 seconds
    const res = await fetch(`${apiUrl}/api/products?page=1&limit=10`, {
      next: { revalidate: 60 }
    })
    
    if (!res.ok) {
      throw new Error('Failed to fetch products')
    }

    const data: ApiResponse = await res.json()
    return data.success ? data.data : []
  } catch (error) {
    console.error('Error fetching products:', error)
    return []
  }
}

export default async function TopDeals() {
  const products = await getProducts()

  // Get cover image or first image
  const getCoverImage = (images: ProductImage[]) => {
    const coverImage = images.find(img => img.isCover)
    return coverImage?.imageUrl || images[0]?.imageUrl || "/placeholder.svg"
  }

  // Calculate discount price (assuming original price is 20% higher)
  const calculateOriginalPrice = (currentPrice: string) => {
    const price = parseFloat(currentPrice)
    return Math.round(price * 1.2) // 20% markup for "original" price
  }

  if (products.length === 0) {
    return (
      <>
        <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
        <div className="py-4 px-2">
          <p className="text-center text-muted-foreground">No products available at the moment.</p>
        </div>
      </>
    )
  }

  return (
    <>
      {/* Title of the banner */}
      <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
      <div className="py-4 px-2">
        {/* Carousel */}
        <ClientCarousel>
          {products.map((product) => (
            <div key={product.id} className="min-w-0">
              <ProductCard
                image={getCoverImage(product.images)}
                name={product.productName}
                priceActual={parseFloat(product.price)}
                priceFrom={calculateOriginalPrice(product.price)}
                id={product.id}
                category={product.category.slug}
                brand={product.brand?.name}
                inStock={product.stockQuantity > 0}
                rating={product._count.orderItems < 0 ? 4.5 : undefined}
                reviewCount={product._count.orderItems > 0 ? product._count.orderItems : undefined}
              />
            </div>
          ))}
        </ClientCarousel>
      </div>
      <a href="/topDeals" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </>
  )
}
