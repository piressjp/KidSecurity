namespace api.DTO.Requests;

public class ValidateLinkCodeRequest
{
    public string Code { get; set; } = string.Empty;
    public int ChildId { get; set; }
}
