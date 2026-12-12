import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Flavors from "@/components/Flavors";
import Features from "@/components/Features";
import Testimonials from "@/components/Testimonials";
import OrderCTA from "@/components/OrderCTA";
import Footer from "@/components/Footer";
import MobileOrderBar from "@/components/MobileOrderBar";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Flavors />
        <Features />
        <Testimonials />
        <OrderCTA />
      </main>
      <Footer />
      {/* espaço para a barra fixa não cobrir o rodapé no celular */}
      <div className="h-24 sm:hidden bg-amber-950" aria-hidden />
      <MobileOrderBar />
    </>
  );
}
