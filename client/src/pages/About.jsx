import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ABOUT_BRANCHES,
    ABOUT_CONTACT,
    ABOUT_METRICS,
    ABOUT_POLICIES,
    ABOUT_STEPS
} from '../assets/aboouData.js';

function About() {
    const [selectedBranch, setSelectedBranch] = useState(ABOUT_BRANCHES[0]);

    const getMapUrl = (branch) => {
        const delta = 0.025;
        const bbox = `${branch.lng - delta},${branch.lat - delta},${branch.lng + delta},${branch.lat + delta}`;
        return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${branch.lat},${branch.lng}`;
    };

    const getPolicyIcon = (index) => {
        switch (index) {
            case 0:
                return (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                );
            case 1:
                return (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                );
            case 2:
                return (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
        }
    };

    return (
        <div className="bg-white text-slate-800">
            {/* 1. UVOD SA MOĆNOM FOTOGRAFIJOM */}
            <section className="max-w-6xl mx-auto px-6 md:px-12 pt-12 pb-16 border-b border-slate-200/80">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-6 space-y-5">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                            <span className="size-1.5 rounded-full bg-primary" />
                            <span>UrbanRide • Est. 2019</span>
                        </div>

                        <h1 className="text-3xl sm:text-[42px] font-bold text-slate-950 tracking-tight leading-[1.12]">
                            Serious cars, transparent terms, five cities across BiH.
                        </h1>

                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                            Founded in Sarajevo in 2019, <span className="font-semibold text-slate-900">UrbanRide</span> bridges the gap between executive fleet quality and effortless digital booking. From agile daily hatchbacks to German business sedans and all-wheel-drive SUVs, every car is maintained to strict dealer standards.
                        </p>

                        <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                            <span>• No hidden desk surcharges</span>
                            <span>• Dealer-inspected fleet</span>
                            <span>• Instant online availability</span>
                        </div>
                    </div>

                    {/* Fotografija BMW / Mercedes klase */}
                    <div className="lg:col-span-6">
                        <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/10] shadow-lg">
                            <img
                                src="https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1400&q=85"
                                alt="Mercedes-Benz & BMW executive fleet"
                                className="w-full h-full object-cover object-center opacity-95"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                                        Curated Fleet
                                    </p>
                                    <p className="text-sm font-bold mt-0.5">
                                        City, Family, SUV & Executive Models
                                    </p>
                                </div>
                                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20">
                                    50+ Vehicles
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ključne brojke */}
                <div className="mt-14 pt-10 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-8">
                    {ABOUT_METRICS.map((item) => (
                        <div key={item.label} className="group">
                            <p className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight group-hover:text-primary transition-colors">
                                {item.value}
                            </p>
                            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                {item.label}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                                {item.sub}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 2. KAKO FUNKCIONIŠE (ČIST HORIZONTALNI TOK BEZ ŠABLONSKIH KARTICA) */}
            <section className="max-w-6xl mx-auto px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                            Booking Flow
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-slate-950 tracking-tight">
                            From verification to the driver’s seat
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500 max-w-sm">
                        Designed to eliminate waiting at the counter—complete everything online before you arrive.
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
                    {ABOUT_STEPS.map((item, index) => (
                        <div key={item.step} className="relative pt-5 border-t-2 border-slate-900">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400">
                                    0{index + 1}
                                </span>
                                <span className="size-1.5 rounded-full bg-slate-300" />
                            </div>
                            <h3 className="mt-3 text-base font-bold text-slate-950">
                                {item.title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. POSLOVNICE + INTERAKTIVNA MAPA */}
            <section id="locations" className="max-w-6xl mx-auto px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="max-w-xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        Locations & Map
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950 tracking-tight">
                        Branches in Bosnia & Herzegovina
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Select any branch below to inspect its exact map pin, address, and operating hours.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                    {/* Lijeva strana: Lista 5 gradova */}
                    <div className="lg:col-span-5 divide-y divide-slate-200/80 border border-slate-200/80 rounded-2xl overflow-hidden bg-white">
                        {ABOUT_BRANCHES.map((branch) => {
                            const isSelected = selectedBranch.city === branch.city;

                            return (
                                <button
                                    key={branch.city}
                                    type="button"
                                    onClick={() => setSelectedBranch(branch)}
                                    className={`w-full text-left p-4 sm:px-5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                                        isSelected
                                            ? 'bg-slate-950 text-white'
                                            : 'hover:bg-slate-50 text-slate-800'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold">
                                                {branch.city}
                                            </span>
                                            <span
                                                className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                                                    isSelected
                                                        ? 'bg-white/15 text-slate-200'
                                                        : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {branch.tag}
                                            </span>
                                        </div>
                                        <p
                                            className={`text-xs mt-1 ${
                                                isSelected ? 'text-slate-300' : 'text-slate-500'
                                            }`}
                                        >
                                            {branch.address}
                                        </p>
                                    </div>

                                    <span
                                        className={`text-xs font-semibold shrink-0 mt-0.5 ${
                                            isSelected ? 'text-white' : 'text-slate-400'
                                        }`}
                                    >
                                        {isSelected ? 'Active' : 'Map'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Desna strana: Interaktivna mapa + detalji */}
                    <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50">
                        <div className="w-full h-72 sm:h-80 bg-slate-100">
                            <iframe
                                key={selectedBranch.city}
                                title={`UrbanRide ${selectedBranch.city} Map`}
                                src={getMapUrl(selectedBranch)}
                                className="w-full h-full border-0"
                                loading="lazy"
                            />
                        </div>

                        <div className="p-5 sm:p-6 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <p className="text-sm font-bold text-slate-950">
                                    UrbanRide — {selectedBranch.city}
                                </p>
                                <p className="text-xs text-slate-600">{selectedBranch.address}</p>
                                <p className="text-xs text-slate-400">{selectedBranch.note}</p>
                            </div>

                            <div className="sm:text-right text-xs space-y-1 shrink-0">
                                <p className="font-semibold text-slate-800">{selectedBranch.hours}</p>
                                <a
                                    href={`tel:${selectedBranch.phone.replace(/\s+/g, '')}`}
                                    className="inline-block font-medium text-primary hover:underline"
                                >
                                    {selectedBranch.phone}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. KEY TERMS BEFORE BOOKING — SA VIZUELNIM NAGLASCIMA I IKONICAMA */}
            <section className="max-w-6xl mx-auto px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                            Rental Policy
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-slate-950 tracking-tight">
                            Key terms before booking
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500 max-w-sm">
                        Four straightforward rules that keep our fleet protected and your pricing predictable.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {ABOUT_POLICIES.map((policy, idx) => (
                        <div
                            key={policy.title}
                            className="group relative p-6 sm:p-7 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-900/30 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-5"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-xl bg-slate-950 text-white group-hover:bg-primary transition-colors flex items-center justify-center shrink-0">
                                        {getPolicyIcon(idx)}
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                                            {policy.badge}
                                        </span>
                                        <h3 className="text-base font-bold text-slate-950">
                                            {policy.title}
                                        </h3>
                                    </div>
                                </div>

                                <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-900 font-extrabold text-xs sm:text-sm tracking-tight shrink-0">
                                    {policy.highlight || ''}
                                </span>
                            </div>

                            <p className="text-sm text-slate-600 leading-relaxed">
                                {policy.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. KONTAKT I POZIV NA FLOTU */}
            <section className="max-w-6xl mx-auto px-6 md:px-12 py-16">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-slate-950 text-white rounded-2xl p-8 sm:p-10">
                    <div className="space-y-2 max-w-lg">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                            Support & Dispatch
                        </p>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Need assistance before reserving?
                        </h2>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            Our team is available daily from{' '}
                            <span className="font-semibold text-white">{ABOUT_CONTACT.supportHours}</span>, with 24/7 roadside assistance for active rentals.
                        </p>
                        <div className="pt-2 flex flex-wrap gap-6 text-xs text-slate-300">
                            <span>
                                Email:{' '}
                                <a href={`mailto:${ABOUT_CONTACT.email}`} className="font-semibold text-white hover:underline">
                                    {ABOUT_CONTACT.email}
                                </a>
                            </span>
                            <span>
                                Phone:{' '}
                                <a href={`tel:${ABOUT_CONTACT.phoneHref}`} className="font-semibold text-white hover:underline">
                                    {ABOUT_CONTACT.phone}
                                </a>
                            </span>
                        </div>
                    </div>

                    <Link
                        to="/cars"
                        className="self-start md:self-auto px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-semibold transition-opacity shrink-0"
                    >
                        Explore Fleet
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default About;