namespace api.DTO.Responses;

public class LinkCodeResponse
{
    public string Code { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public int MinutesValid { get; set; }
}
