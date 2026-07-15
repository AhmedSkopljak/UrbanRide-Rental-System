import React from 'react';

function Title({ title, subTitle, badge, align = "center" }) {
    // Dinamičke klase za poravnanje
    const alignmentClasses = {
        left: "items-start text-left",
        center: "items-center text-center",
        right: "items-end text-right"
    };

    return (
        <div className={`flex flex-col ${alignmentClasses[align]} space-y-2 w-full max-w-3xl ${align === "center" ? "mx-auto" : ""}`}>

            {/* Opcionalni mali bedž iznad naslova (kao u Newsletter sekciji) */}
            {badge && (
                <span className="text-[11px] font-extrabold text-primary uppercase tracking-[0.2em] bg-primary/5 px-3 py-1.5 rounded-full mb-1">
                    {badge}
                </span>
            )}

            {/* Glavni naslov s modernim tracking-om */}
            <h2 className="text-3xl sm:text-4xl md:text-[40px] font-extrabold text-gray-900 tracking-tight leading-none">
                {title}
            </h2>

            {/* Suptilni podnaslov */}
            {subTitle && (
                <p className="text-sm sm:text-base text-gray-500 font-medium leading-relaxed max-w-2xl mt-1">
                    {subTitle}
                </p>
            )}

        </div>
    );
}

export default Title;