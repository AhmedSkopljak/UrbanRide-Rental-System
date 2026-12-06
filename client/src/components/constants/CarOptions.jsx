export const SEATING_OPTIONS = [2, 4, 5, 6, 7, 8, 9];

export const CATEGORY_OPTIONS = [
    "Hatchback",
    "Sedan",
    "Station Wagon",
    "SUV",
    "Van",
    "Luxury / Sport"
];

export const TRANSMISSION_OPTIONS = [
    "Automatic",
    "Manual",
    "Semi-automatic"
];

export const FUEL_OPTIONS = [
    "Gas",
    "Diesel",
    "Petrol",
    "Electric",
    "Hybrid"
];

export const LOCATION_OPTIONS = [
    "Sarajevo",
    "Zenica",
    "Banja Luka",
    "Tuzla",
    "Mostar"
];

export const CAR_BRANDS_MODELS = {
    "Audi": ["A3", "A4", "A5", "A6", "A7", "A8", "Q3", "Q5", "Q7", "Q8", "e-tron"],
    "BMW": ["1 Series", "2 Series", "3 Series", "4 Series", "5 Series", "7 Series", "X1", "X3", "X5", "X6", "X7", "M3", "M4"],
    "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "CLA", "GLA", "GLC", "GLE", "GLS", "G-Class", "V-Class"],
    "Volkswagen": ["Polo", "Golf", "Passat", "Arteon", "T-Roc", "Tiguan", "Touareg", "Touran", "Caddy", "Transporter"],
    "Škoda": ["Fabia", "Scala", "Octavia", "Superb", "Kamiq", "Karoq", "Kodiaq"],
    "Peugeot": ["208", "308", "408", "508", "2008", "3008", "5008", "Rifter"],
    "Renault": ["Clio", "Megane", "Captur", "Kadjar", "Austral", "Koleos", "Trafic"],
    "Toyota": ["Yaris", "Corolla", "Camry", "C-HR", "RAV4", "Land Cruiser", "Hilux"],
    "Hyundai": ["i20", "i30", "Elantra", "Kona", "Tucson", "Santa Fe"],
    "Kia": ["Rio", "Ceed", "Sportage", "Sorento", "EV6"],
    "Ford": ["Fiesta", "Focus", "Mondeo", "Kuga", "Puma", "Transit"],
    "Volvo": ["S60", "S90", "V60", "XC40", "XC60", "XC90"],
    "Porsche": ["911", "Taycan", "Panamera", "Macan", "Cayenne"]
};

export const BRAND_LIST = Object.keys(CAR_BRANDS_MODELS).sort();