using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace api.Data
{
    public class ApplicationDBContext : IdentityDbContext<AppUser>
    {
        public ApplicationDBContext(DbContextOptions dbContextOptions)
        : base(dbContextOptions)
        {

        }

        public DbSet<Stock> Stock { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Portfolio> Portfolios { get; set; }
        public DbSet<PortfolioPurchase> PortfolioPurchases { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
{
    base.OnModelCreating(builder);

    builder.Entity<Portfolio>(x => x.HasKey(p => new { p.AppUserId, p.StockId }));

    // Precizie 18,4 pentru acțiuni fracționare (elimină și warning-ul)
    builder.Entity<Portfolio>()
        .Property(p => p.Shares)
        .HasPrecision(18, 4);

    builder.Entity<Portfolio>()
        .HasOne(u => u.AppUser)
        .WithMany(u => u.Portfolios)
        .HasForeignKey(p => p.AppUserId);

    builder.Entity<Portfolio>()
        .HasOne(u => u.Stock)
        .WithMany(u => u.Portfolios)
        .HasForeignKey(p => p.StockId);

    // Istoricul cumpărărilor: la ștergerea utilizatorului / acțiunii se șterge și istoricul
    builder.Entity<PortfolioPurchase>()
        .HasOne(p => p.AppUser)
        .WithMany()
        .HasForeignKey(p => p.AppUserId)
        .OnDelete(DeleteBehavior.Cascade);

    builder.Entity<PortfolioPurchase>()
        .HasOne(p => p.Stock)
        .WithMany()
        .HasForeignKey(p => p.StockId)
        .OnDelete(DeleteBehavior.Cascade);

    builder.Entity<PortfolioPurchase>()
        .HasIndex(p => new { p.AppUserId, p.StockId });

    List<IdentityRole> roles = new List<IdentityRole>
    {
        new IdentityRole
        {
            Id = "1",
            Name = "Admin",
            NormalizedName = "ADMIN",
            ConcurrencyStamp = "1" // <-- OBLIGATORIU în EF Core 9+ ca să nu genereze Guid aleatoriu!
        },
        new IdentityRole
        {
            Id = "2",
            Name = "User",
            NormalizedName = "USER",
            ConcurrencyStamp = "2" // <-- OBLIGATORIU în EF Core 9+!
        },
    };
    builder.Entity<IdentityRole>().HasData(roles);
}

    }
}