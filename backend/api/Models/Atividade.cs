namespace api.Models
{
    public class Atividade
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Status { get; set; } = "Pendente";
    }
}
