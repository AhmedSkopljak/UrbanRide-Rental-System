import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BranchMap from '../components/BranchMap.jsx';
import {
    ABOUT_BRANCHES,
    ABOUT_CONTACT,
    ABOUT_METRICS,
    ABOUT_POLICIES,
    ABOUT_STEPS
} from '../assets/aboouData.js';

function About() {
    const [selectedBranch, setSelectedBranch] = useState(ABOUT_BRANCHES[0]);

    const getPolicyIcon = (index) => {
        switch (index) {
            case 0:
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                );
            case 1:
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                );
            case 2:
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 22h12M4 9h10M14 22V4a2 2 0 00-2-2H6a2 2 0 00-2 2v18M14 13h2a2 2 0 012 2v2a2 2 0 002 2a2 2 0 002-2V9.83a2 2 0 00-.59-1.42L18 5" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
        }
    };

    return (
        <div className="bg-white text-slate-800">
            {/* 1. INTRODUCTION WITH HERO PHOTO */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 pt-12 pb-16 border-b border-slate-200/80">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-6 space-y-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                            UrbanRide · Est. 2019
                        </p>

                        <h1 className="text-3xl sm:text-[40px] font-bold text-slate-950 tracking-tight leading-[1.14]">
                            Serious cars, transparent terms, five cities across BiH.
                        </h1>

                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                            Founded in Sarajevo in 2019, <span className="font-semibold text-slate-900">UrbanRide</span> bridges the gap between executive fleet quality and effortless digital booking. From agile daily hatchbacks to German business sedans and all-wheel-drive SUVs, every car is maintained to strict dealer standards.
                        </p>

                        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                            <span>No hidden desk surcharges</span>
                            <span className="text-slate-300">·</span>
                            <span>Dealer-inspected fleet</span>
                            <span className="text-slate-300">·</span>
                            <span>Instant online availability</span>
                        </div>
                    </div>

                    {/* Clean fleet photo */}
                    <div className="lg:col-span-6">
                        <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[16/10] border border-slate-200/70">
                            <img
                                src="https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1400&q=85"
                                alt="Mercedes-Benz & BMW executive fleet"
                                decoding="async"
                                className="w-full h-full object-cover object-center"
                            />
                        </div>
                    </div>
                </div>

                {/* Key metrics */}
                <div className="mt-14 pt-10 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-8">
                    {ABOUT_METRICS.map((item) => (
                        <div key={item.label}>
                            <p className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                                {item.value}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                {item.label}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                                {item.sub}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 2. HOW IT WORKS */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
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

                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                    {ABOUT_STEPS.map((item, index) => (
                        <div key={item.step} className="pt-5 border-t border-slate-200">
                            <span className="text-xs font-bold text-primary">
                                0{index + 1}
                            </span>
                            <h3 className="mt-2.5 text-base font-semibold text-slate-950">
                                {item.title}
                            </h3>
                            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. BRANCHES + INTERACTIVE MAP */}
            <section id="locations" className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="max-w-xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Locations & Map
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950 tracking-tight">
                        Branches in Bosnia & Herzegovina
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Select any branch from the list or click a pin on the map to inspect its address and hours.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Left side: List of cities */}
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
                                            ? 'bg-primary text-white'
                                            : 'hover:bg-slate-50 text-slate-800'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold">
                                                {branch.city}
                                            </span>
                                            <span
                                                className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                                                    isSelected
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {branch.tag}
                                            </span>
                                        </div>
                                        <p
                                            className={`text-xs mt-1 ${
                                                isSelected ? 'text-white/85' : 'text-slate-500'
                                            }`}
                                        >
                                            {branch.address}
                                        </p>
                                    </div>

                                    <span
                                        className={`text-xs font-medium shrink-0 mt-0.5 ${
                                            isSelected ? 'text-white' : 'text-slate-400'
                                        }`}
                                    >
                                        {isSelected ? 'Active' : 'View'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Right side: BranchMap + details */}
                    <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50">
                        <BranchMap
                            branches={ABOUT_BRANCHES}
                            selectedBranch={selectedBranch}
                            onSelectBranch={setSelectedBranch}
                        />

                        <div className="p-5 sm:p-6 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <p className="text-sm font-semibold text-slate-950">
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

            {/* 4. KEY TERMS BEFORE BOOKING */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-16 border-b border-slate-200/80">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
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

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
                    {ABOUT_POLICIES.map((policy, idx) => (
                        <div
                            key={policy.title}
                            className="p-5 sm:p-6 rounded-xl border border-slate-200/80 bg-white flex flex-col justify-between gap-4"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                        {getPolicyIcon(idx)}
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-medium text-slate-400 block">
                                            {policy.badge}
                                        </span>
                                        <h3 className="text-sm sm:text-base font-semibold text-slate-950">
                                            {policy.title}
                                        </h3>
                                    </div>
                                </div>

                                {policy.highlight && (
                                    <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md shrink-0">
                                        {policy.highlight}
                                    </span>
                                )}
                            </div>

                            <p className="text-sm text-slate-600 leading-relaxed">
                                {policy.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. CONTACT AND FLEET CALL TO ACTION */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-16">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-slate-900 text-white rounded-2xl p-8 sm:p-10">
                    <div className="space-y-2 max-w-lg">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                            Support & Dispatch
                        </p>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Need assistance before reserving?
                        </h2>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            Our team is available daily from{' '}
                            <span className="font-semibold text-white">{ABOUT_CONTACT.supportHours}</span>, with 24/7 roadside assistance for active rentals.
                        </p>
                        <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-300">
                            <span>
                                Email:{' '}
                                <a href={`mailto:${ABOUT_CONTACT.email}`} className="font-medium text-white hover:underline">
                                    {ABOUT_CONTACT.email}
                                </a>
                            </span>
                            <span>
                                Phone:{' '}
                                <a href={`tel:${ABOUT_CONTACT.phoneHref}`} className="font-medium text-white hover:underline">
                                    {ABOUT_CONTACT.phone}
                                </a>
                            </span>
                        </div>
                    </div>

                    <Link
                        to="/cars"
                        className="self-start md:self-auto px-6 py-3 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition-colors shrink-0"
                    >
                        Explore Fleet
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default About;