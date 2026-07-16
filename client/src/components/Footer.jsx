export default function Footer() {
    return (
        <footer className="mt-20 md:mt-32 w-full border-t border-gray-100 bg-gray-50/50 text-gray-500 px-6 md:px-16 lg:px-24 xl:px-32 pt-16 pb-8">
            <div className="flex flex-col md:flex-row justify-between w-full gap-12 md:gap-16 border-b border-gray-500/20 pb-12">

                {/* Lijeva strana: Logo, tekst i Kontakt podaci */}
                <div className="md:max-w-md">
                    <div className="flex items-center gap-3 mb-6">
                        <img src="/logo.svg" alt="logo" className="h-8 md:h-10 w-auto" />
                        <span className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight">
                            Urban<span className="text-primary">Ride</span>
                        </span>
                    </div>

                    <p className="text-sm leading-relaxed text-gray-400 mb-6">
                        Find the perfect ride for your next journey. We offer a wide selection of safe, reliable, and modern vehicles with an easy booking process and 24/7 support.
                    </p>

                    {/* --- KONTATK PODACI (Novo) --- */}
                    <div className="text-sm space-y-3 border-t border-gray-500/10 pt-4">
                        <div className="flex items-center gap-3 text-gray-400">
                            {/* Lokacija Ikona */}
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-primary">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                            </svg>
                            <span>Sarajevska cesta 42, Sarajevo</span>
                        </div>

                        <div className="flex items-center gap-3 text-gray-400">
                            {/* Telefon Ikona */}
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-primary">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a12.035 12.035 0 0 1-7.143-7.143c-.156-.441.01-.928.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.75Z" />
                            </svg>
                            <a href="tel:+38761123456" className="hover:text-primary transition-colors">+387 61 123 456</a>
                        </div>
                    </div>
                    {/* ----------------------------- */}
                </div>

                {/* Desna strana: Linkovi i Newsletter */}
                <div className="flex-1 flex flex-col sm:flex-row items-start md:justify-end gap-12 md:gap-20">

                    {/* Kompanija */}
                    <div className="min-w-32">
                        <h2 className="font-semibold mb-6 text-gray-800 tracking-wide uppercase text-xs">Company</h2>
                        <ul className="text-sm space-y-3">
                            <li><a href="/" className="hover:text-primary transition-colors duration-200">Home</a></li>
                            <li><a href="/about" className="hover:text-primary transition-colors duration-200">About us</a></li>
                            <li><a href="/contact" className="hover:text-primary transition-colors duration-200">Contact us</a></li>
                            <li><a href="/privacy" className="hover:text-primary transition-colors duration-200">Privacy policy</a></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="max-w-md w-full sm:w-auto">
                        <h2 className="font-semibold text-gray-800 mb-6 tracking-wide uppercase text-xs">Subscribe to our newsletter</h2>
                        <div className="text-sm space-y-3">
                            <p className="text-gray-400 leading-relaxed">The latest news, articles, and resources, sent to your inbox weekly.</p>
                            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row items-stretch gap-2 pt-2">
                                <input
                                    className="border border-gray-300 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-primary outline-none w-full sm:max-w-64 h-10 rounded px-3 transition-all text-gray-700 bg-white"
                                    type="email"
                                    placeholder="Enter your email"
                                    required
                                />
                                <button type="submit" className="bg-primary hover:brightness-110 active:scale-95 transition-all w-full sm:w-28 h-10 text-white font-medium rounded text-sm shadow-sm cursor-pointer">
                                    Subscribe
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>

            {/* Copyright sekcija */}
            <p className="pt-8 text-center text-xs md:text-sm text-gray-400">
                Copyright {new Date().getFullYear()} © <a href="https://prebuiltui.com" className="hover:underline hover:text-primary transition-colors">Ahmed Skopljak</a>. All Rights Reserved.
            </p>
        </footer>
    );
}