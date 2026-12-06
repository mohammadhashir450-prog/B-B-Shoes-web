import dynamic from 'next/dynamic'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/home/HeroSection'
import CuratedCollections from '@/components/home/CuratedCollections'
import ValueMarquee from '@/components/home/ValueMarquee'
import Spotlight from '@/components/home/Spotlight'
import ShoeShowcase from '@/components/home/ShoeShowcase'

const Products = dynamic(() => import('@/components/home/Products'), {
  loading: () => <div className="home-section-skeleton" aria-hidden />,
})

const ModelSlider = dynamic(() => import('@/components/home/ModelSlider'), {
  loading: () => <div className="home-section-skeleton" aria-hidden />,
  ssr: false,
})

const ReviewsSlider = dynamic(() => import('@/components/home/ReviewsSlider'), {
  loading: () => <div className="home-section-skeleton" aria-hidden />,
  ssr: false,
})

const FloatingSocials = dynamic(() => import('@/components/common/FloatingSocials'), {
  ssr: false,
})


export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <HeroSection />
        <ValueMarquee />
        <div className="home-deferred-section">
          <CuratedCollections />
        </div>
        <div className="home-deferred-section">
          <Products />
        </div>
        <Spotlight />
        <ShoeShowcase />
        <div className="home-deferred-section">
          <ModelSlider />
        </div>
        <div className="home-deferred-section">
          <ReviewsSlider />
        </div>

        <FloatingSocials />
      </main>
      <Footer />
    </>
  )
}
