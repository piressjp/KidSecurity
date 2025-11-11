using api.Data;
using api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using api.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi("v1");

// Database em desenvolvimento
// Garante um fallback estável para o caminho do SQLite, evitando bancos diferentes em tempo de execução vs CLI
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    // Usa o ContentRoot (pasta do projeto) para que CLI e runtime apontem para o mesmo arquivo app.db
    var dbPath = Path.Combine(builder.Environment.ContentRootPath, "app.db");
    connectionString = $"Data Source={dbPath}";
}

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString)
);

// JWT Service
builder.Services.AddScoped<JwtService>();

// HttpClient and Push Notification Service
builder.Services.AddHttpClient();
builder.Services.AddSingleton<PushNotificationService>();

// JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "ChaveSuperSecretaParaDesenvolvimento123!@#";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "KidSecurityAPI";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "KidSecurityApp";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
});

builder.Services.AddControllers();
builder.Services.AddSignalR();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()
            .SetIsOriginAllowed(_ => true); // Dev-only: allow all origins for websockets
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Enable CORS
app.UseCors();

// Servir arquivos estáticos (para uploads de fotos, etc.)
app.UseStaticFiles();

// app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<RealtimeHub>("/hubs/realtime");

app.Run();
