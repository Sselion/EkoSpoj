using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Ekospoj.Data;

public class ProjectDbContext : IdentityUserContext<IdentityUser>
{
    public ProjectDbContext(DbContextOptions option) : base(option)
    {

    }

    public DbSet<Project> Projects { get; set; }
    public DbSet<Category> Categories { get; set; }
    public DbSet<Tag> Tags { get; set; }
    public DbSet<Contact> Contacts { get; set; }
    public DbSet<ContactType> ContactTypes { get; set; }
    public DbSet<VisitCount> VisitCounts { get; set; }

}
