import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import ProductCard from '../ProductCard/ProductCard';
import useCategories from '../../hooks/useCategories';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError
  } = useCategories();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsCollection = collection(db, 'products');
        const productSnapshot = await getDocs(productsCollection);
        const productsList = productSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setFeaturedProducts(productsList);
      } catch (err) {
        console.error('Error fetching products:', err);
        setProductsError('Failed to load products');
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const slides = [
    {
      title: "Timeless Elegance Meets Modern Design",
      subtitle: "Handcrafted jewelry pieces that tell your unique story",
      description: "Discover our exclusive collection of artisan jewelry, where every piece is crafted with passion and precision.",
      image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      cta: "Explore Collection",
      ctaLink: "/category/all",
      gradient: "from-rose-500/20 via-pink-500/20 to-purple-500/20",
      badge: "New Arrivals"
    },
    {
      title: "Ethical Luxury, Sustainably Sourced",
      subtitle: "Beauty with a conscience",
      description: "Each piece is created using responsibly sourced materials and ethical practices, ensuring your jewelry looks good and does good.",
      image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      cta: "Learn Our Story",
      ctaLink: "/about",
      gradient: "from-emerald-500/20 via-teal-500/20 to-cyan-500/20",
      badge: "Eco-Friendly"
    },
    {
      title: "Limited Edition Collections",
      subtitle: "Exclusive designs for the discerning collector",
      description: "Own a piece of wearable art. Our limited edition collections feature unique designs that won't be repeated.",
      image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      cta: "Shop Limited Editions",
      ctaLink: "/category/all",
      gradient: "from-amber-500/20 via-orange-500/20 to-red-500/20",
      badge: "Limited Release"
    }
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  if (productsLoading || categoriesLoading) {
    return <div className="text-center py-10">Loading storefront...</div>;
  }

  if (productsError || categoriesError) {
    return (
      <div className="text-center py-10 text-red-500">
        {productsError || categoriesError}
      </div>
    );
  }

  const visibleCategories = categories.filter((category) => category.isActive !== false);

  const featurePosters = [
    {
      title: visibleCategories[0]?.name || 'New Arrivals',
      subtitle: 'Handcrafted for everyday shimmer',
      tag: 'Now Trending',
      slug: visibleCategories[0]?.slug || 'all',
      accent: {
        border: 'border-rose-100',
        bg: 'bg-rose-50/60',
        heading: 'text-rose-900',
        text: 'text-rose-600',
        tagBg: 'bg-rose-100 text-rose-800',
        icon: 'text-rose-500'
      }
    },
    {
      title: visibleCategories[1]?.name || 'Occasion Sets',
      subtitle: 'Couture pieces for special moments',
      tag: 'Limited Release',
      slug: visibleCategories[1]?.slug || 'all',
      accent: {
        border: 'border-amber-100',
        bg: 'bg-amber-50/70',
        heading: 'text-amber-900',
        text: 'text-amber-600',
        tagBg: 'bg-amber-100 text-amber-800',
        icon: 'text-amber-500'
      }
    }
  ];

  const heroPoster = {
    title: 'Curated Capsule Wardrobe',
    subtitle: 'Layerable necklaces, stackable rings, and delicate hoops designed to mix & match.',
    bulletPoints: ['Stylist approved combinations', 'Ships with polishing cloth & care card'],
    slug: visibleCategories[2]?.slug || 'all'
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative h-[600px] md:h-[700px] overflow-hidden bg-gray-900">
        {/* Slides */}
        <div className="relative h-full">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Background Image with Overlay */}
              <div className="absolute inset-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} backdrop-blur-[2px]`} />
                <div className="absolute inset-0 bg-black/40" />
              </div>

              {/* Content */}
              <div className="relative h-full container mx-auto px-4 flex items-center">
                <div className="max-w-3xl text-white">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-2 mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    <span className="text-sm font-medium">{slide.badge}</span>
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 leading-tight">
                    {slide.title}
                  </h1>

                  {/* Subtitle */}
                  <p className="text-xl md:text-2xl mb-4 font-light">
                    {slide.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-base md:text-lg mb-8 text-gray-200 max-w-2xl">
                    {slide.description}
                  </p>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                      to={slide.ctaLink}
                      className="group relative px-8 py-4 bg-white text-gray-900 font-semibold rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl text-center"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        {slide.cta}
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                    
                    <button className="px-8 py-4 bg-white/10 backdrop-blur-md border-2 border-white/50 text-white font-semibold rounded-lg hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2 group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 group-hover:fill-current transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      Add to Wishlist
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 z-10"
          aria-label="Previous slide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 z-10"
          aria-label="Next slide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Dot Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentSlide
                  ? 'w-12 h-3 bg-white'
                  : 'w-3 h-3 bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
        {visibleCategories.length === 0 ? (
          <p className="text-center text-gray-500">No categories have been added yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleCategories.map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.slug}`}
                className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300"
              >
                <div className="h-64 overflow-hidden">
                  <img
                    src={
                      category.image ||
                      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=500&q=60'
                    }
                    alt={category.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <h3 className="text-white text-2xl font-bold mb-2">{category.name}</h3>
                  {category.description && (
                    <p className="text-white text-center px-4">{category.description}</p>
                  )}
                </div>
                <div className="p-4 bg-white">
                  <h3 className="text-lg font-semibold text-center">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
        {visibleCategories.length > 0 && (
          <div className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 w-full mx-auto">
              <div className="flex flex-col gap-4">
                {featurePosters.map((poster) => (
                  <Link
                    key={poster.title}
                    to={`/category/${poster.slug}`}
                    className={`relative h-[190px] bg-white border-2 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition ${poster.accent.border}`}
                  >
                    <div className={`absolute inset-0 ${poster.accent.bg}`} />
                    <div className="relative z-10 p-6 h-full flex flex-col justify-between">
                      <div>
                        <h3 className={`text-2xl font-semibold mb-1 ${poster.accent.heading}`}>
                          {poster.title}
                        </h3>
                        <p className={`text-sm ${poster.accent.text}`}>{poster.subtitle}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${poster.accent.tagBg}`}>
                          {poster.tag}
                        </span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className={`h-7 w-7 ${poster.accent.icon}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <Link
                to={`/category/${heroPoster.slug}`}
                className="relative h-auto md:h-[390px] bg-white border-2 border-indigo-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition"
              >
                <div className="absolute inset-0 bg-indigo-50/60" />
                <div className="relative z-10 p-6 md:p-8 h-full flex flex-col justify-between">
                  <div>
                    <h3 className="text-3xl font-semibold text-indigo-900 mb-3">
                      {heroPoster.title}
                    </h3>
                    <p className="text-indigo-700 text-base">
                      {heroPoster.subtitle}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {heroPoster.bulletPoints.map((point) => (
                      <div key={point} className="flex items-center space-x-3 text-sm text-gray-700">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-indigo-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs font-semibold bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                      Styling Studio Edit
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8 text-indigo-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Featured Products</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Discover our handpicked selection of premium jewelry pieces that combine quality craftsmanship with timeless design.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard 
                key={product.id}
                compact={true}
                product={{
                  ...product,
                  description: product.category
                }}
              />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/category/all"
              className="inline-block bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-8 rounded-md transition-colors"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="bg-gradient-to-r from-pink-600 to-purple-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Find Your Perfect Piece?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Sign up for our newsletter and get 15% off your first order!
          </p>
          <form className="max-w-md mx-auto flex">
            <input
              type="email"
              placeholder="Your email address"
              className="flex-grow px-4 py-3 rounded-l-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-300"
              required
            />
            <button
              type="submit"
              className="bg-gray-900 hover:bg-black text-white font-semibold px-6 py-3 rounded-r-md transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;