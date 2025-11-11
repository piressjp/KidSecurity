using Microsoft.EntityFrameworkCore;
using api.Models;

namespace api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) {}

        public DbSet<Atividade> Atividades { get; set; }
        public DbSet<Lembrete> Lembretes { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<LinkCode> LinkCodes { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<DeviceUsageLog> DeviceUsageLogs { get; set; }
        public DbSet<Mensagem> Mensagens { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configurar relacionamento Responsável-Filho
            modelBuilder.Entity<User>()
                .HasOne(u => u.Responsavel)
                .WithMany(u => u.Filhos)
                .HasForeignKey(u => u.ResponsavelId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configurar relacionamento LinkCode-Responsavel
            modelBuilder.Entity<LinkCode>()
                .HasOne(lc => lc.Responsavel)
                .WithMany()
                .HasForeignKey(lc => lc.ResponsavelId)
                .OnDelete(DeleteBehavior.Cascade);

            // Índices simples para performance de chat
            modelBuilder.Entity<Mensagem>()
                .HasIndex(m => new { m.RemetenteId, m.DestinatarioId });
            modelBuilder.Entity<Mensagem>()
                .HasIndex(m => m.DataEnvio);
        }
    }
}
