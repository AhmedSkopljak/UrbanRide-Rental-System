import React from 'react';

const TESTIMONIALS = [
    {
        id: 1,
        name: "Amir Hadžić",
        location: "Sarajevo",
        car: "Mercedes-Benz C-Class",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
        rating: 5,
        review: "Booked online in two minutes and picked up the car near the airport without any desk delays. Spotless interior, full tank, and exact price from the website."
    },
    {
        id: 2,
        name: "Jelena Kovačević",
        location: "Banja Luka",
        car: "Volkswagen Golf 8",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
        rating: 5,
        review: "Needed a reliable car for a three-day business trip between Banja Luka and Sarajevo. Everything was clear upfront with zero hidden fees at drop-off."
    },
    {
        id: 3,
        name: "Marko Marić",
        location: "Mostar",
        car: "BMW 3 Series",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
        rating: 4,
        review: "Smooth handover and a very well-maintained fleet. Returning the car took less than five minutes. Definitely my go-to option when visiting BiH."
    },
    {
        id: 4,
        name: "Lejla Begović",
        location: "Tuzla",
        car: "Audi Q5",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
        rating: 5,
        review: "Took the Q5 for a weekend trip to Bjelašnica. Winter tires were in great shape and support answered my question about extending the trip within minutes."
    },
    {
        id: 5,
        name: "Nikola Petrović",
        location: "Zenica",
        car: "Škoda Octavia",
        image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop",
        rating: 5,
        review: "No unnecessary paperwork or upselling at pickup. Car was clean, smelled fresh, and the fuel policy is straightforward and fair."
    },
    {
        id: 6,
        name: "Selma Delić",
        location: "Sarajevo",
        car: "Porsche Macan",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop",
        rating: 5,
        review: "Rented for a wedding weekend. The car looked brand new and the whole online reservation process felt effortless from start to finish."
    }
];

const Star = ({ filled }) => (
    <svg
        className={`w-4 h-4 ${filled ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`}
        viewBox="0 0 20 20"
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const Testimonials = () => {
    // Duplicate list for seamless infinite scroll
    const loopItems = [...TESTIMONIALS, ...TESTIMONIALS];

    return (
        <section className="py-16 md:py-20 overflow-hidden">
            {/* Local CSS for silky-smooth marquee */}
            <style>{`
                @keyframes urbanride-marquee {
                    0% {
                        transform: translate3d(0, 0, 0);
                    }
                    100% {
                        transform: translate3d(-50%, 0, 0);
                    }
                }
                .marquee-track {
                    display: flex;
                    width: max-content;
                    animation: urbanride-marquee 45s linear infinite;
                    will-change: transform;
                }
                .marquee-container:hover .marquee-track {
                    animation-play-state: paused;
                }
                .marquee-mask {
                    -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
                    mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
                }
            `}</style>

            {/* Header */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="max-w-xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Driver Reviews
                    </p>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                        Trusted by drivers across BiH
                    </h2>
                    <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                        Real feedback from customers who booked their daily drives and business trips with UrbanRide.
                    </p>
                </div>

                {/* Aggregate rating */}
                <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 shrink-0 self-start sm:self-auto">
                    <span className="text-2xl font-bold text-slate-950 tracking-tight">4.8</span>
                    <div>
                        <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} filled />
                            ))}
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                            Based on 120+ rentals
                        </p>
                    </div>
                </div>
            </div>

            {/* Smooth infinite horizontal marquee */}
            <div className="marquee-container marquee-mask mt-10 w-full overflow-hidden py-2">
                <div className="marquee-track">
                    {loopItems.map((item, idx) => (
                        <div
                            key={`${item.id}-${idx}`}
                            className="w-[300px] sm:w-[350px] shrink-0 mr-5 bg-white p-6 rounded-2xl border border-slate-200/80 border-t-2 border-t-slate-200 hover:border-t-primary hover:border-slate-300 transition-colors duration-300 flex flex-col justify-between gap-6"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 5 }).map((_, index) => (
                                            <Star key={index} filled={item.rating > index} />
                                        ))}
                                    </div>
                                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md truncate">
                                        {item.car}
                                    </span>
                                </div>

                                <p className="text-sm leading-relaxed text-slate-700">
                                    “{item.review}”
                                </p>
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-10 h-10 rounded-full object-cover bg-slate-100 shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">
                                        {item.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {item.location}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;