# UrbanRide Rental System
 
![.NET](https://img.shields.io/badge/.NET-9.0-512BD4?logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-EF_Core_9-CC2927)
 
UrbanRide is a full-stack car rental web application. Customers can find an available vehicle and book it online, while administrators manage the fleet, reservations and drivers from a separate admin panel.
 
**Live Demo:** [urban-ride-rental-system.vercel.app](https://urban-ride-rental-system.vercel.app)
 
## How It Works
 
1. A customer creates an account and fills in their driver profile, including a photo of their driver's license.
2. An administrator reviews the profile and verifies or rejects the driver.
3. A verified customer chooses a vehicle and rental dates. The application checks availability and calculates the price, including any discounts.
4. The new reservation is pending until an administrator confirms or cancels it.
5. After a completed rental, the customer can leave a review for that vehicle.
 
## Features
 
### Customer Side
 
- Search and filter vehicles, and view vehicle details
- Check availability by location and date
- Manage profile, password and driver's license
- View and cancel reservations
- Subscribe to the newsletter
 
### Admin Panel
 
- Dashboard with a business overview
- Add, edit and delete vehicles
- Manage vehicle availability and discounts
- Manage reservation statuses
- Verify drivers
- Manage newsletter subscribers
 
## Business Rules
 
- Only verified drivers aged 21 or older can make a reservation.
- The driver's license must be valid until the return date.
- The same vehicle cannot be booked twice for overlapping dates.
- Customers can cancel up to 24 hours before pickup.
- Rentals of 14+ days get a 10% discount, and 30+ days get 20%.
 
## Tech Stack
 
- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router, Axios, Leaflet
- **Backend:** ASP.NET Core 9, Entity Framework Core, SQL Server
- **Authentication:** JWT, BCrypt
- **Image storage:** ImageKit
- **Testing:** xUnit, Moq (backend); Vitest, React Testing Library (frontend)
 
## Project Structure
 
```
UrbanRide-Rental-System/
├── client/                      # React application
│   ├── public/
│   └── src/
│       ├── assets/              # Images and icons
│       ├── components/          # Reusable UI components
│       │   ├── admin/
│       │   ├── car-details/
│       │   ├── cars/
│       │   ├── constants/
│       │   └── profile/
│       ├── context/             # Global app state
│       ├── pages/               # Application pages
│       │   └── admin/           # Admin panel pages
│       ├── tests/               # Vitest tests
│       ├── utils/               # Helper functions (pricing)
│       ├── App.jsx              # Routes
│       └── main.jsx             # Entry point
└── server/
    ├── server/                  # ASP.NET Core Web API
    │   ├── Controllers/         # API endpoints
    │   ├── Services/            # Business logic
    │   ├── Interfaces/          # Service contracts
    │   ├── Models/              # Entities and enums
    │   ├── DTOs/                # Data transfer objects
    │   ├── Data/                # Database context
    │   ├── Migrations/          # EF Core migrations
    │   └── Program.cs           # App configuration
    ├── server.Tests/            # xUnit tests
    └── server.sln
```
 
## Getting Started
 
You need the .NET 9 SDK, Node.js, SQL Server and an ImageKit account.
 
### Backend
 
Create `server/server/appsettings.json` using `appsettings.Example.json` as a template, and add a `JwtSecret` value of at least 32 characters. Install the `dotnet-ef` tool if you don't have it, then run:
 
```bash
cd server/server
dotnet ef database update
dotnet run --launch-profile http
```
 
The API runs at `http://localhost:5050`, with Swagger at `/swagger`.
 
### Frontend
 
Create `client/.env`:
 
```env
VITE_BASE_URL=http://localhost:5050
VITE_CURRENCY=€
```
 
Then, from the project root:
 
```bash
cd client
npm install
npm run dev
```
 
The app runs at `http://localhost:5173`.
 
### Admin Account
 
Register in the app, run the query below, then sign in again.
 
```sql
UPDATE Users SET Role = 1 WHERE Email = 'your@email.com';
```
 
## Testing
 
### Backend
 
```bash
cd server
dotnet test server.Tests
```
 
Tests require a local SQL Server (`Server=.`) and recreate the `UrbanRideDB_Test` database.
 
### Frontend
 
From the project root:
 
```bash
cd client
npm install
npm run test:run
```
 
Use `npm test` to run the tests in watch mode.
 
## Author
 
[Ahmed Skopljak](https://github.com/AhmedSkopljak)
 
