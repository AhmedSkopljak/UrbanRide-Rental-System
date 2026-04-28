using Backend.Data;
using Backend.Interfaces;
using Backend.Repositories;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

//CORS konfiguracija
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
});

// Dodajemo kontrolere sa JSON opcijama protiv kružnih referenci
builder.Services.AddControllers()
    .AddJsonOptions(options => 
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

// DbContext
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Dependency Injection za UnitOfWork
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

// OpenAPI i Swagger
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer(); // Dodaj ovo za bolju podršku Swaggeru
builder.Services.AddSwaggerGen();           // Klasični Swagger generator

var app = builder.Build();

//Use CORS
app.UseCors("AllowReactApp");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // Aktiviramo Swagger vizuelni interfejs
    app.UseSwagger();
    app.UseSwaggerUI();
    
    // Ovo je za .NET 9 OpenAPI specifikaciju
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Ovdje možeš dodati onaj Seeder koji smo pominjali ako želiš automatske podatke
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<ApplicationDbContext>();
    // DbSeeder.Seed(context); // Otkomentariši ako si napravio Seeder klasu
}

app.Run();