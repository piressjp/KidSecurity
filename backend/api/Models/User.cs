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
    }
}
