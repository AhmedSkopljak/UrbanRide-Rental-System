import React from 'react';

function Pagination({
                        currentPage,
                        totalItems,
                        itemsPerPage,
                        onPageChange,
                        scrollToTop = true
                    }) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        onPageChange(page);
        if (scrollToTop) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Generates page numbers with "..." when there are many pages (e.g. 1 ... 4 5 6 ... 10)
    const getPageNumbers = () => {
        const pages = [];
        const delta = 1; // number of pages to display to the left and right of the current page

        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                (i >= currentPage - delta && i <= currentPage + delta)
            ) {
                pages.push(i);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }
        return pages;
    };

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Info text: Showing 1-5 of 24 */}
            <p className="text-xs font-medium text-slate-400">
                Showing <span className="font-semibold text-slate-700">{startItem}</span>–
                <span className="font-semibold text-slate-700">{endItem}</span> of{' '}
                <span className="font-semibold text-slate-700">{totalItems}</span>
            </p>

            {/* Navigation buttons */}
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                    ← Prev
                </button>

                {getPageNumbers().map((page, idx) =>
                    page === '...' ? (
                        <span
                            key={`dots-${idx}`}
                            className="px-2 py-1 text-xs font-semibold text-slate-400 select-none"
                        >
                            ...
                        </span>
                    ) : (
                        <button
                            key={page}
                            type="button"
                            onClick={() => handlePageChange(page)}
                            className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                currentPage === page
                                    ? 'bg-slate-950 text-white shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            {page}
                        </button>
                    )
                )}

                <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                    Next →
                </button>
            </div>
        </div>
    );
}

export default Pagination;