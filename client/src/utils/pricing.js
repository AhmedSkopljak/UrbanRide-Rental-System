export function getCarPricing(car) {
    const basePrice = Number(car?.pricePerDay ?? 0);
    const discountPercentage = Math.max(0, Math.min(90, Number(car?.discountPercentage ?? car?.DiscountPercentage ?? 0)));
    const hasCarDiscount = discountPercentage > 0;

    const effectiveDailyPrice = hasCarDiscount
        ? Math.round((basePrice * (100 - discountPercentage)) / 100 * 100) / 100
        : basePrice;

    return {
        basePrice,
        discountPercentage,
        hasCarDiscount,
        effectiveDailyPrice
    };
}

export function calculateRentalQuote(car, totalDays) {
    const { basePrice, discountPercentage, hasCarDiscount, effectiveDailyPrice } = getCarPricing(car);
    const days = Math.max(1, Number(totalDays || 1));

    const baseSubtotal = Math.round(days * basePrice * 100) / 100;
    const afterCarDiscountSubtotal = Math.round(days * effectiveDailyPrice * 100) / 100;
    const carDiscountAmount = Math.round((baseSubtotal - afterCarDiscountSubtotal) * 100) / 100;

    // 30+ dana -> 20% dodatnog popusta | 14-29 dana -> 10% dodatnog popusta
    const durationDiscountPercent = days >= 30 ? 20 : days >= 14 ? 10 : 0;
    const finalTotal = durationDiscountPercent > 0
        ? Math.round((afterCarDiscountSubtotal * (100 - durationDiscountPercent)) / 100 * 100) / 100
        : afterCarDiscountSubtotal;

    const durationDiscountAmount = Math.round((afterCarDiscountSubtotal - finalTotal) * 100) / 100;
    const totalSavings = Math.round((baseSubtotal - finalTotal) * 100) / 100;

    return {
        days,
        basePrice,
        discountPercentage,
        hasCarDiscount,
        effectiveDailyPrice,
        baseSubtotal,
        afterCarDiscountSubtotal,
        carDiscountAmount,
        durationDiscountPercent,
        durationDiscountAmount,
        finalTotal,
        totalSavings
    };
}