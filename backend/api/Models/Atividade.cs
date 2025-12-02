using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Atividade
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public bool Concluida { get; set; } = false;
        public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
        
        // Relacionamento com o filho que deve fazer a atividade
        public int FilhoId { get; set; }
        [ForeignKey("FilhoId")]
        public User? Filho { get; set; }
        
        // Relacionamento com o responsável que criou a atividade
        public int ResponsavelId { get; set; }
        [ForeignKey("ResponsavelId")]
        public User? Responsavel { get; set; }
    }
}
