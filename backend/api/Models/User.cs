namespace api.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        // NOTE: For the prototype we store the password directly. Replace with hashed passwords in production.
        public string Senha { get; set; } = string.Empty;
        // account type: "responsavel" | "filho"
        public string AccountType { get; set; } = "responsavel";
        
        // Dados adicionais do perfil
        public DateTime? DataNascimento { get; set; }
        public int? Idade { get; set; }
        // public string? Genero { get; set; }
        public string? FotoPerfilUrl { get; set; }
        public string? PushToken { get; set; }
        
        // Dados de monitoramento (apenas para filhos)
        public int TempoUsoHoje { get; set; } = 0; // em minutos
        public int BateriaNivel { get; set; } = 100; // percentual 0-100
        public DateTime? UltimaAtualizacao { get; set; }

        // Localização atual do filho
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public DateTime? LocationUpdatedAt { get; set; }
        
        // Relacionamento: Se é responsável, pode ter vários filhos
        public int? ResponsavelId { get; set; }
        public User? Responsavel { get; set; }
        public ICollection<User> Filhos { get; set; } = new List<User>();
    }
}
