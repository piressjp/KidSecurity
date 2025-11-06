using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using api.Data;
using api.Models;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public NotificationsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/notifications/{responsavelId}
        [HttpGet("{responsavelId}")]
        public async Task<ActionResult<IEnumerable<Notification>>> GetByResponsavel(int responsavelId)
        {
            var list = await _context.Notifications
                .Where(n => n.ResponsavelId == responsavelId)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
            return Ok(list);
        }

        // POST: api/notifications/{id}/read
        [HttpPost("{id}/read")]
        public async Task<IActionResult> MarkRead(int id)
        {
            var n = await _context.Notifications.FindAsync(id);
            if (n == null) return NotFound();
            n.IsRead = true;
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
