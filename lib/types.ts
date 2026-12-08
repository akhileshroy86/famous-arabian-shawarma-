export interface MenuItem { id: string; cat: string; name: string; price: number; veg: boolean; desc: string; tag?: string; available: boolean }
export interface StreamEvent { type: "menu"; id: string; available: boolean }
export interface GoogleReview { id: string; author: string; rating: number | null; date: string | null; text: string; images: string[] }
export interface GoogleReviewsResponse { rating: number | null; reviewCount: number | null; reviews: GoogleReview[] }
