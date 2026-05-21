using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using AfetYonetim.API.Middleware;
using AfetYonetim.API.Services;
using AfetYonetim.Application.Common.Behaviors;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Application.Common.Mappings;
using AfetYonetim.Domain.Interfaces;
using AfetYonetim.Infrastructure.Auth;
using AfetYonetim.Infrastructure.Cache;
using AfetYonetim.Infrastructure.Gps;
using AfetYonetim.Infrastructure.Nlp;
using AfetYonetim.Infrastructure.Persistence;
using AfetYonetim.Infrastructure.Persistence.Repositories;
using AfetYonetim.Infrastructure.RealTime;
using AfetYonetim.Infrastructure.Sms;
using MediatR;
using Microsoft.AspNetCore.SignalR;
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);

// Database
var databaseProvider = builder.Configuration["DatabaseProvider"] ?? "SqlServer";
if (databaseProvider == "InMemory")
{
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseInMemoryDatabase("AfetYonetimDb"));
}
else
{
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseSqlServer(builder.Configuration.GetConnectionString("SqlServer")!));
}

// Cache — use InMemory in development (no Redis dependency), Redis in production
IRedisCacheService cacheService;
if (databaseProvider == "InMemory")
{
    cacheService = new InMemoryCacheService();
}
else
{
    var redisConnectionString = builder.Configuration.GetConnectionString("Redis")!;
    cacheService = new RedisCacheService(redisConnectionString);
}
builder.Services.AddSingleton(cacheService);

// JWT Auth
var jwtSecret = builder.Configuration["Jwt:Secret"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
var jwtAudience = builder.Configuration["Jwt:Audience"]!;
var accessTokenExpiryMinutes = int.Parse(builder.Configuration["Jwt:AccessTokenExpiryMinutes"] ?? "60");

var jwtTokenService = new JwtTokenService(jwtSecret, jwtIssuer, jwtAudience, accessTokenExpiryMinutes);
builder.Services.AddSingleton<IJwtTokenService>(jwtTokenService);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1)
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/api/hubs"))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IReportRepository, ReportRepository>();
builder.Services.AddScoped<IOfferRepository, OfferRepository>();
builder.Services.AddScoped<INlpClusterRepository, NlpClusterRepository>();
builder.Services.AddScoped<ICoordinateAssignmentRepository, CoordinateAssignmentRepository>();
builder.Services.AddScoped<IUserActivityLogRepository, UserActivityLogRepository>();
builder.Services.AddScoped<IBlacklistRepository, BlacklistRepository>();
builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

// Unit of Work
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

// Application Services
builder.Services.AddSingleton<IGpsService, GpsService>();
builder.Services.AddSingleton<INlpEngine, TfIdfNlpEngine>();
builder.Services.AddSingleton<ISmsProvider, MockSmsProvider>();
builder.Services.AddScoped<IReportHubService, ReportHubService>();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddScoped<IUserActivityLogger, UserActivityLogger>();
builder.Services.AddHttpContextAccessor();

// MediatR
builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(AfetYonetim.Application.Auth.Commands.SmsRequest.SmsRequestCommand).Assembly);
    cfg.AddOpenBehavior(typeof(LoggingBehavior<,>));
    cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
});

// FluentValidation
builder.Services.AddValidatorsFromAssembly(typeof(AfetYonetim.Application.Reports.Commands.CreateReport.CreateReportCommand).Assembly);

// AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile).Assembly);

// Controllers + Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Afet Yonetim Sistemi API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// SignalR
builder.Services.AddSignalR().AddJsonProtocol(options =>
{
    options.PayloadSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
              .SetIsOriginAllowed(_ => true);
    });
});

// Rate Limiting
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("default", config =>
    {
        config.PermitLimit = 100;
        config.Window = TimeSpan.FromMinutes(1);
        config.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        config.QueueLimit = 0;
    });
});

// ════════════════ APP PIPELINE ════════════════
var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    await AfetYonetim.API.Data.SeedData.InitializeAsync(db);
}

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();
app.UseRateLimiter();
app.UseRouting();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<AnomalyDetectionMiddleware>();
app.UseMiddleware<InputSanitizationMiddleware>();

app.MapControllers();
app.MapHub<ReportHub>("/api/hubs/reports");

app.Run();
