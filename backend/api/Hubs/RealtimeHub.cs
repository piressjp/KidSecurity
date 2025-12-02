using Microsoft.AspNetCore.SignalR;

namespace api.Hubs
{
    public class RealtimeHub : Hub
    {
        // Client should call this after connecting to join their user group
        public async Task RegisterUser(int userId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user:{userId}");
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            // Nothing special for now; groups auto-clean on disconnect
            await base.OnDisconnectedAsync(exception);
        }
        // Allow client to explicitly leave (optional)
        public async Task UnregisterUser(int userId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user:{userId}");
        }
    }
}
