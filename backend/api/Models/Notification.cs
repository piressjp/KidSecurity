namespace api.Models
{
    public class Notification
    {
        public int Id { get; set; }
        public int ResponsavelId { get; set; }
        public int ChildId { get; set; }
        public string Type { get; set; } = string.Empty; // e.g., "battery_low"
        public string Message { get; set; } = string.Empty;
        public bool IsRead { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
