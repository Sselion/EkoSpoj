using Ekospoj.Authentication;
using Ekospoj.Data;
using Ekospoj.Email;
using Ekospoj.Images;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddTransient<IEmailSender, EmailSender>();

string connStr = builder.Configuration.GetConnectionString("ProjectConnectionString")
    ?? throw new InvalidOperationException("Missing configuration: ConnectionStrings:ProjectConnectionString");

builder.Services.AddDbContext<ProjectDbContext>(options =>
        options.UseLazyLoadingProxies().UseMySql(connStr, ServerVersion.AutoDetect(connStr))
    );

builder.Services.AddSingleton<LogoStorage>();

builder.Services.AddAdminAuthentication(builder.Environment);

var app = builder.Build();

app.UseCors(builder => builder
    .AllowAnyOrigin()
    .AllowAnyMethod()
    .AllowAnyHeader());

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    //app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

string logoFolder = app.Services.GetRequiredService<LogoStorage>().Folder;
Directory.CreateDirectory(logoFolder);
app.UseStaticFiles(new StaticFileOptions
{
    RequestPath = LogoStorage.UrlPath,
    FileProvider = new PhysicalFileProvider(logoFolder),
    OnPrepareResponse = context => context.Context.Response.Headers["X-Content-Type-Options"] = "nosniff"
});
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

// Only controllers with an explicit [Route] are reachable.
app.MapControllers();

app.MapFallbackToFile("index.html");

await app.SeedAdminAsync();

app.Run();
