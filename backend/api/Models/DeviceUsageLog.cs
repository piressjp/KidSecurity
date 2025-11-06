namespace api.Models
{
    public class DeviceUsageLog
    {
        public int Id { get; set; }
        public int ChildId { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public int UsageMinutes { get; set; }
        public int BatteryLevel { get; set; }
    }
}
