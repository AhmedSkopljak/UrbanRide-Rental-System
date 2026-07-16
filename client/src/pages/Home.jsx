import React from 'react';
import Hero from "../components/Hero.jsx";
import FeaturedSection from "../components/FeaturedSection.jsx";
import Banner from "../components/Banner.jsx";
import Testimonials from "../components/Testimonials.jsx";
import Footer from "../components/Footer.jsx";

function Home() {
    return (
        <>
            <Hero />
            <FeaturedSection />
            <Banner />
            <Testimonials />
            <Footer />
        </>
    );
}

export default Home;