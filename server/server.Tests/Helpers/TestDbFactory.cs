using Microsoft.EntityFrameworkCore;
using server.Data;

namespace server.Tests.Helpers;

public static class TestDbFactory
{
    private const string TestConnectionString =
        "Server=.;Database=UrbanRideDB_Test;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True";

    public static AppDbContext CreateFreshDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlServer(TestConnectionString)
            .Options;

        var context = new AppDbContext(options);

        // Ensures a clean test database before each test
        context.Database.EnsureDeleted();
        context.Database.EnsureCreated();

        return context;
    }
}