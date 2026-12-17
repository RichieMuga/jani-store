# Jani Store - Modern E-Commerce Platform

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://jani-store.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat&logo=typescript)](https://typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-blue?style=flat&logo=postgresql)](https://postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com)
[![Better Auth](https://img.shields.io/badge/Better-Auth-green?style=flat)](https://better-auth.com)

## 📖 Overview

Jani Store is a full-featured e-commerce platform built with modern web technologies. It provides a seamless shopping experience with robust admin capabilities for managing products, orders, inventory, and customer relationships. The platform integrates M-Pesa payments for the Kenyan market and features a beautiful, responsive design.

🎨 **[View Design on Figma](https://www.figma.com/design/yGFB9OzqhPee1LzGdjwHWq/Jani-Store?node-id=883-20&m=dev&t=OC06eAsrBzCmueVv-1)**

## ✨ Key Features

### 🛍️ Customer Experience
- **Product Browsing** - Browse products by categories, brands, colors, and sizes
- **Advanced Search** - Search and filter products with multiple criteria
- **Shopping Cart** - Real-time cart management with quantity adjustments
- **Wishlist** - Save favorite products for later
- **Secure Checkout** - Multi-step checkout with shipping and payment options
- **Order Tracking** - Track order status and shipment progress
- **Product Reviews** - Rate and review purchased products

### 👨‍💼 Admin Dashboard
- **📊 Dashboard Analytics** - Real-time sales, orders, and revenue statistics
- **🏷️ Product Management** - Create, edit, and manage product catalog
- **📦 Inventory Control** - Stock management and low-stock alerts
- **📋 Order Management** - View, edit, and update order statuses
- **🚚 Shipment Tracking** - Manage shipments and delivery schedules
- **👥 Customer Management** - View and manage customer profiles
- **💰 Promos & Discounts** - Create and manage promotional campaigns
- **💳 Refund Processing** - Handle customer refunds and returns
- **🎨 Catalog Organization** - Manage categories, colors, sizes, and brands
- **⚙️ Store Settings** - Configure store information and preferences

### 🏗️ Modern Tech Stack
- **Next.js 14** - React framework with App Router for optimal performance
- **TypeScript** - Full type safety for better development experience
- **PostgreSQL + Prisma** - Robust relational database with type-safe ORM
- **Tailwind CSS + shadcn/ui** - Beautiful, accessible UI components
- **Better Auth** - Modern authentication with email verification
- **Resend** - Transactional email delivery service
- **M-Pesa (Daraja API)** - Mobile money payments (⚠️ Integration in progress)
- **Cloudflare R2** - Object storage for product images
- **Redux Toolkit** - Global state management for modals and UI
- **TanStack Query** - Server state management and data caching

## 🛠️ System Requirements

### Essential Dependencies
| Software | Version | Purpose | Download Link |
|----------|---------|---------|---------------|
| **Node.js** | 18.0.0+ | JavaScript runtime environment | [nodejs.org](https://nodejs.org) |
| **npm** | 9.0.0+ | Package manager (comes with Node.js) | Included with Node.js |
| **PostgreSQL** | 12.0+ | Database server | [postgresql.org](https://postgresql.org) |
| **Git** | Latest | Version control | [git-scm.com](https://git-scm.com) |

### Optional but Recommended
| Software | Purpose | Download Link |
|----------|---------|---------------|
| **pgAdmin** | PostgreSQL database management GUI | [pgadmin.org](https://www.pgadmin.org) |
| **VS Code** | Code editor with excellent TypeScript support | [code.visualstudio.com](https://code.visualstudio.com) |
| **Postman/Insomnia** | API testing and development | [postman.com](https://postman.com) / [insomnia.rest](https://insomnia.rest/) |

## 🚀 Quick Start Guide

### 1️⃣ Clone the Repository
```bash
git clone <repository-url>
cd jani-store
```

### 2️⃣ Environment Setup
Create your environment configuration file:
```bash
cp env.example .env
```

Update the `.env` file with your credentials:
```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/jani_store"

# Better Auth Configuration
BETTER_AUTH_SECRET="your-super-secret-key-here"
BETTER_AUTH_URL="http://localhost:3000"

# Email Configuration (Resend)
RESEND_API_KEY="your-resend-api-key"
EMAIL_FROM="noreply@yourdomain.com"

# M-Pesa Daraja API (⚠️ Integration in progress)
MPESA_CONSUMER_KEY="your-mpesa-consumer-key"
MPESA_CONSUMER_SECRET="your-mpesa-consumer-secret"
MPESA_PASSKEY="your-mpesa-passkey"
MPESA_SHORTCODE="your-business-shortcode"
MPESA_CALLBACK_URL="http://localhost:3000/api/payments/mpesa/callback"

# Paystack Configuration (Alternative payment method)
PAYSTACK_SECRET_KEY="your-paystack-secret-key"
PAYSTACK_PUBLIC_KEY="your-paystack-public-key"

# Cloudflare R2 Storage
R2_ACCOUNT_ID="your-r2-account-id"
R2_ACCESS_KEY_ID="your-r2-access-key"
R2_SECRET_ACCESS_KEY="your-r2-secret-key"
R2_BUCKET_NAME="your-bucket-name"
R2_PUBLIC_URL="https://your-r2-public-url.com"

# Application Settings
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 3️⃣ Install Dependencies
```bash
npm install
```

### 4️⃣ Database Setup
Set up your PostgreSQL database:

1. **Create Database** (run in PostgreSQL):
   ```sql
   CREATE DATABASE jani_store;
   ```

2. **Generate Prisma Client & Run Migrations**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

3. **Seed Initial Data** (optional but recommended):
   ```bash
   npx prisma db seed
   ```

### 5️⃣ Launch the Application
```bash
npm run dev
```

🎉 **Success!** Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Available Scripts

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `npm run dev` | Start development server | Daily development |
| `npm run build` | Create production build | Before deployment |
| `npm run start` | Run production server | After building |
| `npm run lint` | Check code quality | Before committing code |

## 🏗️ Project Architecture

```
jani-store/
├── 📁 app/                           # Next.js App Router
│   ├── 🌐 api/                       # Backend API routes
│   │   ├── auth/                     # Better Auth endpoints
│   │   ├── payments/                 # Payment processing (M-Pesa, Paystack)
│   │   ├── products/                 # Product CRUD operations
│   │   ├── orders/                   # Order management
│   │   ├── cart/                     # Shopping cart operations
│   │   ├── categories/               # Category management
│   │   ├── colors/                   # Color management
│   │   ├── sizes/                    # Size management
│   │   ├── brands/                   # Brand management
│   │   ├── promos/                   # Promo code management
│   │   ├── shipments/                # Shipment tracking
│   │   └── wishlists/                # Wishlist operations
│   │
│   ├── 🔐 (admin)/                   # Admin dashboard routes
│   │   └── admin/
│   │       ├── dashboard/            # Analytics & overview
│   │       ├── products/             # Product management
│   │       │   ├── create/           # Create new product
│   │       │   ├── edit/[id]/        # Edit product
│   │       │   └── view/[id]/        # View product details
│   │       ├── orders/               # Order management
│   │       │   ├── edit/[id]/        # Edit order
│   │       │   └── view/[id]/        # View order details
│   │       ├── customers/            # Customer management
│   │       │   └── [id]/             # Customer details
│   │       ├── inventory/            # Inventory control
│   │       ├── shipments/            # Shipment management
│   │       ├── refunds/              # Refund processing
│   │       ├── promos-and-discounts/ # Promo management
│   │       ├── categories/           # Category management
│   │       ├── colors/               # Color management
│   │       ├── sizes/                # Size management
│   │       ├── store-settings/       # Store configuration
│   │       └── onboarding/           # Admin onboarding
│   │
│   ├── 🛍️ (public)/                  # Customer-facing routes
│   │   ├── (auth)/                   # Authentication pages
│   │   │   └── auth/
│   │   │       ├── login/            # Login page
│   │   │       └── signup/           # Signup page
│   │   ├── (products)/               # Product browsing
│   │   │   └── products/
│   │   │       └── [category]/
│   │   │           ├── page.tsx      # Category listing
│   │   │           └── [id]/         # Product details
│   │   ├── (cart)/                   # Shopping cart
│   │   │   └── cart/[cartId]/
│   │   ├── (checkout)/               # Checkout process
│   │   │   └── checkout/[cartId]/
│   │   │       └── shipping/         # Shipping details
│   │   ├── (payment)/                # Payment page
│   │   │   └── payment/
│   │   ├── (orders)/                 # Order management
│   │   │   └── orders/[orderId]/
│   │   │       └── track_order/      # Order tracking
│   │   └── page.tsx                  # Homepage
│   │
│   ├── 🧩 common/                    # Shared UI components
│   │   ├── banners/                  # Homepage banners
│   │   ├── buttons/                  # Reusable buttons
│   │   ├── cards/                    # Product/admin cards
│   │   ├── carousels/                # Image carousels
│   │   ├── checkout/                 # Checkout components
│   │   ├── dropdowns/                # Dropdown menus
│   │   ├── footers/                  # Footer components
│   │   ├── forms/                    # Form components
│   │   ├── modals/                   # Modal dialogs
│   │   ├── navbars/                  # Navigation bars
│   │   ├── payment/                  # Payment forms
│   │   ├── product/                  # Product display components
│   │   ├── search/                   # Search components
│   │   └── sidebars/                 # Sidebar components
│   │
│   ├── 🔄 contexts/                  # React contexts
│   │   └── product-context.tsx       # Product state context
│   │
│   ├── 📝 types/                     # TypeScript types
│   │   └── product.ts                # Product types
│   │
│   └── 🛠️ utils/                     # Utility functions
│       ├── dateFunctions.ts          # Date formatting
│       ├── footerLinks.ts            # Footer links config
│       ├── navbarLinks.tsx           # Navbar links config
│       ├── product.ts                # Product utilities
│       └── slugify.tsx               # URL slug generation
│
├── 🎨 components/ui/                 # shadcn/ui components
│   ├── badge.tsx
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── input.tsx
│   ├── select.tsx
│   └── ... (other UI components)
│
├── 🎣 hooks/                         # Custom React hooks
│   └── use-toast.ts                  # Toast notifications
│
├── 📚 lib/                           # Core libraries & utilities
│   ├── backend/                      # Server-side utilities
│   │   ├── auth.ts                   # Better Auth configuration
│   │   ├── auth-middleware.ts        # Auth middleware
│   │   ├── mpesa.ts                  # M-Pesa integration (WIP)
│   │   ├── paystack.ts               # Paystack integration
│   │   ├── prisma.ts                 # Prisma client
│   │   └── r2-client.ts              # Cloudflare R2 client
│   │
│   ├── frontend/                     # Client-side utilities
│   │   ├── auth-client.ts            # Auth client
│   │   ├── store.ts                  # Redux store config
│   │   ├── StoreProvider.tsx         # Redux provider
│   │   │
│   │   ├── features/                 # Redux slices
│   │   │   ├── buttons/              # Button state
│   │   │   ├── custom/               # Cart state
│   │   │   ├── dropdowns/            # Dropdown state
│   │   │   ├── modals/               # Modal state
│   │   │   └── user/                 # User state
│   │   │
│   │   ├── hooks/                    # Redux hooks
│   │   │   └── hook.ts
│   │   │
│   │   └── mockData/                 # Development data
│   │       ├── customer-dummy-data.ts
│   │       ├── refund-dummy-data.ts
│   │       └── shipment-dummy-data.ts
│   │
│   └── utils.ts                      # General utilities
│
├── 🗄️ prisma/                        # Database schema
│   └── schema.prisma                 # Prisma schema
│
└── 🖼️ public/                        # Static assets
    ├── logo/                         # Brand logos
    ├── payment-logo/                 # Payment method logos
    └── products/                     # Product images
```

## 🔐 Authentication System

This project uses [**Better Auth**](https://better-auth.com) - a modern, type-safe authentication library for Next.js.

### Features
- ✅ Email/Password authentication
- ✅ Email verification via Resend
- ✅ Secure session management
- ✅ Role-based access control (Admin/Customer)
- ✅ Protected API routes
- ✅ TypeScript-first with full type safety

### Configuration
Authentication is configured in `lib/backend/auth.ts` with Better Auth providing:
- Secure password hashing
- JWT token management
- Session persistence
- Email verification flows

## 💳 Payment Integration

### M-Pesa (Daraja API)
**⚠️ Status: Integration in Progress**

M-Pesa payment integration is currently being implemented using the Safaricom Daraja API. This will enable:
- STK Push for customer-initiated payments
- Payment verification and callbacks
- Transaction status tracking
- Automatic payment reconciliation

Configuration is in `lib/backend/mpesa.ts`

### Paystack
Fully integrated alternative payment method supporting:
- Card payments (Visa, Mastercard)
- Payment verification
- Refund processing
- Webhook handling

## 📧 Email Service

**Resend** is used for transactional emails including:
- Email verification
- Order confirmations
- Shipping notifications
- Password reset
- Welcome emails

Configure in your `.env` file:
```bash
RESEND_API_KEY="your-resend-api-key"
EMAIL_FROM="noreply@yourdomain.com"
```

## 🗃️ State Management Architecture

### Redux Toolkit
Used exclusively for **modal and UI state management**:
- Opening/closing modals
- UI toggle states
- Dropdown visibility
- Filter states

**Example slices:**
- `categoryModalSlice` - Category modal state
- `cartSlice` - Shopping cart UI state
- `filterModalSlice` - Filter modal state
- `loginModalSlice` - Login prompt state

### React State (useState)
Used for **local component state**:
- Form inputs
- Component-specific UI state
- Temporary values
- Local toggles

### TanStack Query (React Query)
Used for **server state management**:
- API data fetching
- Caching responses
- Background refetching
- Optimistic updates
- Mutation handling

This separation ensures:
- ✅ Clear state ownership
- ✅ Better performance
- ✅ Easier debugging
- ✅ Type safety throughout

## 📦 Key Dependencies Explained

### Core Framework
- **next** (14.2.32) - React framework with App Router
- **react** (^18) - UI library
- **typescript** (^5) - Type safety

### Database & ORM
- **@prisma/client** (^6.7.0) - Type-safe database client
- **prisma** (^6.7.0) - Database ORM and migrations

### Authentication
- **better-auth** (^1.4.1) - Modern auth library
- **resend** (^6.5.2) - Email delivery service

### State Management
- **@reduxjs/toolkit** (^2.2.8) - Redux state management
- **react-redux** (^9.1.2) - React bindings for Redux
- **@tanstack/react-query** (^5.61.5) - Server state management

### UI Components
- **@radix-ui/** - Accessible UI primitives
- **lucide-react** (^0.525.0) - Icon library
- **tailwindcss** (^3.4.1) - Utility-first CSS
- **tailwind-merge** (^2.6.0) - Tailwind class merger
- **class-variance-authority** (^0.7.1) - Component variants

### Payment Processing
- **axios** (^1.13.2) - HTTP client for API calls
- **react-paystack** (^6.0.0) - Paystack React integration

### Cloud Storage
- **@aws-sdk/client-s3** (^3.939.0) - S3-compatible storage (R2)

### Utilities
- **zod** (^4.1.13) - Schema validation
- **date-fns** (^3.6.0) - Date manipulation
- **clsx** (^2.1.1) - Conditional classnames

### UI Enhancements
- **embla-carousel-react** (^8.6.0) - Carousel component
- **recharts** (^3.0.2) - Chart library for analytics
- **react-phone-input-2** (^2.15.1) - Phone number input

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy automatically on push to main branch

### Environment Variables for Production
Ensure all required environment variables are set in your deployment platform:
- Database connection string
- Better Auth secrets
- Resend API key
- Payment gateway credentials
- R2 storage credentials

## 🔧 Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Verify PostgreSQL is running
sudo service postgresql status

# Check connection string in .env
# Ensure database exists
psql -U postgres -c "SELECT datname FROM pg_database;"
```

**Better Auth Issues**
```bash
# Ensure secret is set
echo $BETTER_AUTH_SECRET

# Regenerate if needed
openssl rand -base64 32
```

**Port 3000 Already in Use**
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

**Module Not Found**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json .next
npm install
```

**Prisma Client Not Generated**
```bash
# Generate Prisma client
npx prisma generate

# If database schema changed
npx prisma db push
```

## 📝 Development Notes

### M-Pesa Integration Status
The M-Pesa payment integration is currently **in progress**. The following needs to be completed:
- [x] STK Push implementation
- [x] Callback handling
- [x] Payment verification
- [x] Transaction reconciliation
- [x] Error handling and retries

### Contributing
This is a personal project, but suggestions and feedback are welcome!

## 👨‍💻 Developer

**Developer Name**  
🐱 GitHub: [@YourGitHub](https://github.com/yourusername)

---

## 📄 License

This project is private and proprietary.

---

**⭐ Built with Next.js, TypeScript, and Modern Web Technologies**
