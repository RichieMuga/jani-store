export const BUSINESS_CATEGORIES = [
  { value: "ELECTRONICS",          label: "Electronics" },
  { value: "FASHION",              label: "Fashion & Apparel" },
  { value: "FOOD_AND_BEVERAGE",    label: "Food & Beverage" },
  { value: "HEALTH_AND_BEAUTY",    label: "Health & Beauty" },
  { value: "HOME_AND_LIVING",      label: "Home & Living" },
  { value: "SPORTS_AND_FITNESS",   label: "Sports & Fitness" },
  { value: "BOOKS_AND_STATIONERY", label: "Books & Stationery" },
  { value: "TOYS_AND_GAMES",       label: "Toys & Games" },
  { value: "AUTOMOTIVE",           label: "Automotive" },
  { value: "GENERAL",              label: "General / Other" },
] as const

export type BusinessCategory = typeof BUSINESS_CATEGORIES[number]["value"]

export interface OnboardingFormData {
  storeName:        string
  storeEmail:       string
  contactInfo:      string
  location:         string
  businessCategory: BusinessCategory
  description:      string
  isAgeRestricted:  boolean
}
