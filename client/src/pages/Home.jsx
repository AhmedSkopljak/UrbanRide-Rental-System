import React from 'react';
import Hero from "../components/Hero.jsx";
import FeaturedSection from "../components/FeaturedSection.jsx";
import Banner from "../components/Banner.jsx";

function Home() {
    return (
        <>
            <Hero />
            <FeaturedSection />
            <Banner />
        </>
    );
}

export default Home;