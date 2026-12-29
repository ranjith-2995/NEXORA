
import {
  House,
  Wrench,
  Zap
} from "lucide-react";

export const services = [
  {
    id: "deep-cleaning",
    name: "Deep Home Cleaning",
    category: "Home Cleaning",
    description:
      "Complete home cleaning by experienced professionals. Enjoy a fresh, hygienic and sparkling home.",
    price: 999,
    rating: 4.9,
    reviews: 245,
    duration: "2–3 Hours",
    icon: House,
    color: "purple",
    features: [
      "Living room deep cleaning",
      "Bedroom cleaning",
      "Kitchen cleaning",
      "Bathroom sanitization",
      "Dust and stain removal"
    ]
  },
  {
    id: "plumbing",
    name: "Plumbing Service",
    category: "Plumbing",
    description:
      "Professional plumbing solutions for leaks, pipe repairs and everyday maintenance.",
    price: 499,
    rating: 4.8,
    reviews: 186,
    duration: "1–2 Hours",
    icon: Wrench,
    color: "blue",
    features: [
      "Leak detection",
      "Tap and pipe repairs",
      "Drain cleaning",
      "Bathroom fittings",
      "Water flow inspection"
    ]
  },
  {
    id: "electrical",
    name: "Electrical Repair",
    category: "Electrical",
    description:
      "Reliable electrical repair and maintenance services from experienced professionals.",
    price: 599,
    rating: 4.9,
    reviews: 210,
    duration: "1–2 Hours",
    icon: Zap,
    color: "orange",
    features: [
      "Switchboard inspection",
      "Lighting installation",
      "Fan repairs",
      "Wiring inspection",
      "Electrical troubleshooting"
    ]
  }
];
