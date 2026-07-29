using Microsoft.EntityFrameworkCore;

namespace server.Data;

public static class DatabaseExtensions
{
    public static void TestDbConnection<TContext>(this IHost app) where TContext : DbContext
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;
        var logger = services.GetRequiredService <ILogger<Program>>();

        try
        {
            var dbContext = services.GetRequiredService<TContext>();

            if (dbContext.Database.CanConnect())
            {
                logger.LogInformation("---Database connection established---");
            }
            else
            {
                logger.LogWarning("---No database connection established---");
            }
        }
        catch (Exception e)
        {
            logger.LogError("---Error with database connection---");
        }
    }
}