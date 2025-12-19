"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Slide {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    ctaText: string;
    ctaLink: string;
    textColor?: "light" | "dark";
}

interface HeroSliderProps {
    slides?: Slide[];
    autoPlayInterval?: number;
}

const defaultSlides: Slide[] = [
    {
        id: "1",
        title: "New Season",
        subtitle: "Spring Collection 2024",
        description: "Discover our latest arrivals with up to 40% off",
        image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80",
        ctaText: "Shop Now",
        ctaLink: "/products?newArrivals=true",
        textColor: "dark",
    },
    {
        id: "2",
        title: "Trending Now",
        subtitle: "Men's Fashion",
        description: "Elevate your style with our premium collection",
        image: "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?w=1920&q=80",
        ctaText: "Shop Men",
        ctaLink: "/products?category=men",
        textColor: "light",
    },
    {
        id: "3",
        title: "Limited Edition",
        subtitle: "Women's Essentials",
        description: "Curated pieces for the modern woman",
        image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=80",
        ctaText: "Shop Women",
        ctaLink: "/products?category=women",
        textColor: "light",
    },
    {
        id: "4",
        title: "Little Ones",
        subtitle: "Kids Collection",
        description: "Adorable styles for your little fashionistas",
        image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=1920&q=80",
        ctaText: "Shop Kids",
        ctaLink: "/products?category=kids",
        textColor: "light",
    },
];

export function HeroSlider({
    slides = defaultSlides,
    autoPlayInterval = 5000,
}: HeroSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    const goToSlide = useCallback((index: number) => {
        setCurrentIndex(index);
    }, []);

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, [slides.length]);

    const goToPrev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    }, [slides.length]);

    useEffect(() => {
        if (!isAutoPlaying) return;

        const interval = setInterval(goToNext, autoPlayInterval);
        return () => clearInterval(interval);
    }, [isAutoPlaying, autoPlayInterval, goToNext]);

    const currentSlide = slides[currentIndex];

    return (
        <section
            className="relative h-[60vh] min-h-[500px] md:h-[80vh] lg:h-[90vh] overflow-hidden"
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
        >
            {/* Slides */}
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={cn(
                        "absolute inset-0 transition-opacity duration-1000",
                        index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
                    )}
                >
                    {/* Background Image */}
                    <Image
                        src={slide.image}
                        alt={slide.title}
                        fill
                        priority={index === 0}
                        className="object-cover"
                        sizes="100vw"
                    />

                    {/* Overlay */}
                    <div
                        className={cn(
                            "absolute inset-0",
                            slide.textColor === "dark"
                                ? "bg-white/30"
                                : "bg-black/40"
                        )}
                    />

                    {/* Content */}
                    <div className="absolute inset-0 flex items-center">
                        <div className="container mx-auto px-4">
                            <div
                                className={cn(
                                    "max-w-xl transform transition-all duration-700",
                                    index === currentIndex
                                        ? "translate-y-0 opacity-100"
                                        : "translate-y-8 opacity-0"
                                )}
                            >
                                <span
                                    className={cn(
                                        "text-sm md:text-base font-medium uppercase tracking-widest",
                                        slide.textColor === "dark"
                                            ? "text-gray-800"
                                            : "text-white/80"
                                    )}
                                >
                                    {slide.subtitle}
                                </span>
                                <h1
                                    className={cn(
                                        "text-4xl md:text-6xl lg:text-7xl font-bold mt-2 mb-4",
                                        slide.textColor === "dark" ? "text-gray-900" : "text-white"
                                    )}
                                >
                                    {slide.title}
                                </h1>
                                <p
                                    className={cn(
                                        "text-lg md:text-xl mb-8",
                                        slide.textColor === "dark"
                                            ? "text-gray-700"
                                            : "text-white/90"
                                    )}
                                >
                                    {slide.description}
                                </p>
                                <Button
                                    size="lg"
                                    className={cn(
                                        "text-base px-8",
                                        slide.textColor === "dark"
                                            ? "bg-gray-900 hover:bg-gray-800 text-white"
                                            : "bg-white hover:bg-gray-100 text-gray-900"
                                    )}
                                    asChild
                                >
                                    <Link href={slide.ctaLink}>{slide.ctaText}</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Navigation Arrows */}
            <button
                onClick={goToPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full transition-all"
                aria-label="Previous slide"
            >
                <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full transition-all"
                aria-label="Next slide"
            >
                <ChevronRight className="w-6 h-6 text-white" />
            </button>

            {/* Dots Navigation */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={cn(
                            "w-3 h-3 rounded-full transition-all",
                            index === currentIndex
                                ? "bg-white w-8"
                                : "bg-white/50 hover:bg-white/80"
                        )}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </section>
    );
}
