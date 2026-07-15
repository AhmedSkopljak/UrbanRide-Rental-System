import React from 'react';

const Testimonials = () => {
    const testimonials = [
        {
            id: 1,
            name: "Emma Rodriguez",
            address: "Barcelona, Spain",
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop", // Prikladnija ženska slika za Emmu
            rating: 5,
            review: "Exceptional service and attention to detail. Everything was handled professionally and efficiently from start to finish. Highly recommended!"
        },
        {
            id: 2,
            name: "Liam Johnson",
            address: "New York, USA",
            image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
            rating: 4,
            review: "I’m truly impressed by the quality and consistency. The entire process was smooth, and the results exceeded all expectations. Thank you!"
        },
        {
            id: 3,
            name: "Sophia Lee",
            address: "Seoul, South Korea",
            image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop", // Prikladnija ženska slika za Sophiju
            rating: 5,
            review: "Fantastic experience! From start to finish, the team was professional, responsive, and genuinely cared about delivering great results."
        }
    ];

    const Star = ({ filled }) => (
        <svg
            className={`w-4 h-4 ${filled ? "text-amber-400 fill-amber-400" : "text-slate-200"}`}
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 17.25l-6.16 3.73 1.64-7.03L2.5 9.77l7.19-.61L12 2.5l2.31 6.66 7.19.61-5 4.18 1.64 7.03z" />
        </svg>
    );

    return (
        <div className="flex flex-col items-center px-6 md:px-16 lg:px-24 py-20 bg-slate-50/30">
            {/* Header sekcija */}
            <div className="flex flex-col justify-center items-center text-center max-w-2xl">
                {/* Suptilan bedž iznad naslova */}
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase bg-indigo-50/60 border border-indigo-100/40 px-3 py-1 rounded-md mb-4">
                    Reviews
                </span>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
                    Customer Testimonials
                </h1>
                <p className="text-sm md:text-base text-slate-500 mt-3 leading-relaxed">
                    Hear what our users say about us. We're always looking for ways to improve.
                    If you have a positive experience with us, leave a review.
                </p>
            </div>

            {/* Grid kartica */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 max-w-6xl w-full">
                {testimonials.map((testimonial) => (
                    <div
                        key={testimonial.id}
                        className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-100/80 hover:border-slate-200/50 transition-all duration-300 flex flex-col justify-between"
                    >
                        <div>
                            {/* Zvijezdice */}
                            <div className="flex items-center gap-1 mb-5">
                                {Array(5).fill(0).map((_, index) => (
                                    <Star key={index} filled={testimonial.rating > index} />
                                ))}
                            </div>

                            {/* Tekst recenzije */}
                            <p className="text-[15px] leading-relaxed text-slate-600 font-normal">
                                "{testimonial.review}"
                            </p>
                        </div>

                        {/* Profil korisnika na dnu */}
                        <div className="flex items-center gap-3.5 mt-8 border-t border-slate-50 pt-5">
                            <img
                                className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-50"
                                src={testimonial.image}
                                alt={testimonial.name}
                            />
                            <div>
                                <h2 className="text-sm text-slate-900 font-semibold tracking-wide">
                                    {testimonial.name}
                                </h2>
                                <p className="text-xs text-slate-400 font-medium">
                                    {testimonial.address}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Testimonials;