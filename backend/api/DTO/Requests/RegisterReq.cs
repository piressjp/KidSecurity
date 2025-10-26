namespace api.DTO.Requests;

public class RegisterRequest
{
    public string Nome { get; set; }
    public string Email { get; set; }
    public string Senha { get; set; }
    public string AccountType { get; set; }
}
