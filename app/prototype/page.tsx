import type { Metadata } from "next";
import SkiggoPrototype from "@/components/skiggo-prototype";

export const metadata: Metadata = {
  title: "Interactive product preview",
  description: "Explore the Skiggo mobility, delivery and local services prototype for Onitsha.",
};

export default function PrototypePage() {
  return <SkiggoPrototype />;
}
