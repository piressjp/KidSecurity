namespace api.Models
{
    public class LinkCode
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public int ResponsavelId { get; set; }
        public User Responsavel { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public bool IsUsed { get; set; } = false;
        public int? UsedByChildId { get; set; }
    }
}
