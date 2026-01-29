export interface Testimonial {
  id: string;
  name: string;
  role: string;
  roleFr: string;
  image: string;
  content: string;
  contentFr: string;
  rating: number;
  date?: string;
  department?: string;
}

export interface TestimonialStats {
  totalTestimonials: number;
  averageRating: number;
  satisfactionRate: number;
}
