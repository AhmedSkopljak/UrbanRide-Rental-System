import { describe, it, expect } from 'vitest';
import { getCarPricing, calculateRentalQuote } from '../utils/pricing.js';

describe('getCarPricing', () => {
    it('returns the base price with no discount when discountPercentage is not set', () => {
        const result = getCarPricing({ pricePerDay: 100 });

        expect(result).toEqual({
            basePrice: 100,
            discountPercentage: 0,
            hasCarDiscount: false,
            effectiveDailyPrice: 100,
        });
    });

    it('calculates the discounted price correctly and supports PascalCase DiscountPercentage from the backend', () => {
        const result = getCarPricing({ pricePerDay: 100, DiscountPercentage: 15 });

        expect(result.hasCarDiscount).toBe(true);
        expect(result.discountPercentage).toBe(15);
        expect(result.effectiveDailyPrice).toBe(85);
    });

    it('clamps the discount within the 0% to 90% range', () => {
        expect(getCarPricing({ pricePerDay: 100, discountPercentage: 150 }).discountPercentage).toBe(90);
        expect(getCarPricing({ pricePerDay: 100, discountPercentage: 150 }).effectiveDailyPrice).toBe(10);

        expect(getCarPricing({ pricePerDay: 100, discountPercentage: -20 }).discountPercentage).toBe(0);
        expect(getCarPricing({ pricePerDay: 100, discountPercentage: -20 }).effectiveDailyPrice).toBe(100);
    });

    it('safely handles null/undefined car objects', () => {
        const result = getCarPricing(null);

        expect(result.basePrice).toBe(0);
        expect(result.discountPercentage).toBe(0);
        expect(result.effectiveDailyPrice).toBe(0);
    });
});

describe('calculateRentalQuote', () => {
    it('defaults to a minimum of 1 day when given 0, a negative number, or null', () => {
        expect(calculateRentalQuote({ pricePerDay: 80 }, 0).days).toBe(1);
        expect(calculateRentalQuote({ pricePerDay: 80 }, -5).days).toBe(1);
        expect(calculateRentalQuote({ pricePerDay: 80 }, null).days).toBe(1);
    });

    it('does not apply a duration discount for 13 days (just below the threshold)', () => {
        const quote = calculateRentalQuote({ pricePerDay: 100 }, 13);

        expect(quote.durationDiscountPercent).toBe(0);
        expect(quote.durationDiscountAmount).toBe(0);
        expect(quote.finalTotal).toBe(1300);
        expect(quote.totalSavings).toBe(0);
    });

    it('applies a 10% duration discount for 14 days and stacks it with the car discount (matching the backend)', () => {
        // $100 - 10% (car) = $90/day * 14 = $1260, minus 10% (14+ days) = $1134.00
        const quote = calculateRentalQuote({ pricePerDay: 100, discountPercentage: 10 }, 14);

        expect(quote.baseSubtotal).toBe(1400);
        expect(quote.afterCarDiscountSubtotal).toBe(1260);
        expect(quote.carDiscountAmount).toBe(140);
        expect(quote.durationDiscountPercent).toBe(10);
        expect(quote.durationDiscountAmount).toBe(126);
        expect(quote.finalTotal).toBe(1134);
        expect(quote.totalSavings).toBe(266);
    });

    it('applies a 10% (not 20%) duration discount for 29 days', () => {
        const quote = calculateRentalQuote({ pricePerDay: 100 }, 29);

        expect(quote.durationDiscountPercent).toBe(10);
        expect(quote.finalTotal).toBe(2610);
    });

    it('applies a 20% duration discount for 30 or more days and stacks it with the car discount', () => {
        // $100 - 10% (car) = $90/day * 30 = $2700, minus 20% (30+ days) = $2160.00
        const quote = calculateRentalQuote({ pricePerDay: 100, discountPercentage: 10 }, 30);

        expect(quote.durationDiscountPercent).toBe(20);
        expect(quote.finalTotal).toBe(2160);
        expect(quote.totalSavings).toBe(840);
    });
});