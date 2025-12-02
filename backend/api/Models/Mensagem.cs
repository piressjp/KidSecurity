using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Mensagem
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Conteudo { get; set; } = string.Empty;

        public DateTime DataEnvio { get; set; } = DateTime.UtcNow;

        // Relacionamentos
        [ForeignKey(nameof(Remetente))]
        public int RemetenteId { get; set; }
        public User? Remetente { get; set; }

        [ForeignKey(nameof(Destinatario))]
        public int DestinatarioId { get; set; }
        public User? Destinatario { get; set; }

        public bool Lida { get; set; } = false;
    }
}
