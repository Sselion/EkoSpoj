using Ekospoj.Data;
using Microsoft.AspNetCore.Identity;

namespace Ekospoj.Authentication
{
    public static class AdminAuthentication
    {
        public static void AddAdminAuthentication(this IServiceCollection services, IWebHostEnvironment environment)
        {
            services.AddIdentityCore<IdentityUser>(options =>
                {
                    options.User.RequireUniqueEmail = true;

                    // Length matters more than special characters.
                    options.Password.RequiredLength = 12;
                    options.Password.RequireNonAlphanumeric = false;
                    options.Password.RequireUppercase = false;
                    options.Password.RequireLowercase = false;
                    options.Password.RequireDigit = false;

                    options.Lockout.MaxFailedAccessAttempts = 5;
                    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);

                    options.Stores.MaxLengthForKeys = 128;
                })
                .AddEntityFrameworkStores<ProjectDbContext>()
                .AddSignInManager();

            services.AddAuthentication(IdentityConstants.ApplicationScheme).AddIdentityCookies();
            services.AddAuthorization();

            services.ConfigureApplicationCookie(options =>
            {
                options.Cookie.Name = "ekospoj.admin";
                options.Cookie.HttpOnly = true;
                options.Cookie.SameSite = SameSiteMode.Strict;
                options.Cookie.SecurePolicy = environment.IsDevelopment()
                    ? CookieSecurePolicy.SameAsRequest
                    : CookieSecurePolicy.Always;
                options.ExpireTimeSpan = TimeSpan.FromHours(8);
                options.SlidingExpiration = true;

                // This is an API: answer with a status code instead of redirecting to a login page.
                options.Events.OnRedirectToLogin = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return Task.CompletedTask;
                };
                options.Events.OnRedirectToAccessDenied = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    return Task.CompletedTask;
                };
            });
        }

        /// <summary>
        /// Creates the account from AdminSeed:Email and AdminSeed:Password if it does not exist yet.
        /// An existing account is never changed.
        /// </summary>
        public static async Task SeedAdminAsync(this WebApplication app)
        {
            string? email = app.Configuration["AdminSeed:Email"];
            string? password = app.Configuration["AdminSeed:Password"];
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password)) return;

            try
            {
                using IServiceScope scope = app.Services.CreateScope();
                var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
                if (await users.FindByEmailAsync(email) != null) return;

                IdentityResult result = await users.CreateAsync(new IdentityUser { UserName = email, Email = email }, password);
                if (result.Succeeded)
                    app.Logger.LogInformation("Admin account created.");
                else
                    app.Logger.LogError("Admin account was not created: {Errors}",
                        string.Join(" ", result.Errors.Select(e => e.Description)));
            }
            catch (Exception ex)
            {
                // The public site must start even if the database is unavailable or not migrated.
                app.Logger.LogError(ex, "Admin account could not be created.");
            }
        }
    }
}
