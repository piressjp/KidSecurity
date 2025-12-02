using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;
using api.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AtividadesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<RealtimeHub> _hub;

        public AtividadesController(AppDbContext context, IHubContext<RealtimeHub> hub)
        {
            _context = context;
            _hub = hub;
        }

        // GET: api/atividades/filho/{filhoId}
        [HttpGet("filho/{filhoId}")]
        public async Task<ActionResult<IEnumerable<Atividade>>> GetByFilho(int filhoId)
        {
            var atividades = await _context.Atividades
                .Where(a => a.FilhoId == filhoId)
                .OrderByDescending(a => a.DataCriacao)
                .ToListAsync();
            
            return Ok(atividades);
        }

        // POST: api/atividades
        [HttpPost]
        public async Task<ActionResult<Atividade>> Post([FromBody] Atividade atividade)
        {
            if (string.IsNullOrWhiteSpace(atividade.Titulo))
            {
                return BadRequest(new { message = "Título é obrigatório" });
            }

            atividade.DataCriacao = DateTime.UtcNow;
            atividade.Concluida = false;

            _context.Atividades.Add(atividade);
            await _context.SaveChangesAsync();

            // Notificar filho e responsável
            try
            {
                await _hub.Clients.Group($"user:{atividade.FilhoId}")
                    .SendAsync("atividadeAtualizada", "created", atividade);
                await _hub.Clients.Group($"user:{atividade.ResponsavelId}")
                    .SendAsync("atividadeAtualizada", "created", atividade);
            }
            catch { /* ignore realtime failures */ }
            
            return CreatedAtAction(nameof(GetByFilho), new { filhoId = atividade.FilhoId }, atividade);
        }

        // PUT: api/atividades/{id}/concluir
        [HttpPut("{id}/concluir")]
        public async Task<ActionResult> MarcarConcluida(int id, [FromBody] bool concluida)
        {
            var atividade = await _context.Atividades.FindAsync(id);
            
            if (atividade == null)
            {
                return NotFound(new { message = "Atividade não encontrada" });
            }

            atividade.Concluida = concluida;
            await _context.SaveChangesAsync();

            // Notificar filho e responsável
            try
            {
                await _hub.Clients.Group($"user:{atividade.FilhoId}")
                    .SendAsync("atividadeAtualizada", "updated", atividade);
                await _hub.Clients.Group($"user:{atividade.ResponsavelId}")
                    .SendAsync("atividadeAtualizada", "updated", atividade);
            }
            catch { }
            
            return Ok(new { message = "Status atualizado", atividade });
        }

        // DELETE: api/atividades/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var atividade = await _context.Atividades.FindAsync(id);
            
            if (atividade == null)
            {
                return NotFound(new { message = "Atividade não encontrada" });
            }

            var filhoId = atividade.FilhoId;
            var responsavelId = atividade.ResponsavelId;

            _context.Atividades.Remove(atividade);
            await _context.SaveChangesAsync();

            // Notificar remoção
            try
            {
                await _hub.Clients.Group($"user:{filhoId}")
                    .SendAsync("atividadeDeletada", id);
                await _hub.Clients.Group($"user:{responsavelId}")
                    .SendAsync("atividadeDeletada", id);
            }
            catch { }
            
            return Ok(new { message = "Atividade removida" });
        }
    }
}
