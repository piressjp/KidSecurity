using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AtividadesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AtividadesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Atividade>>> Get()
        {
            return await _context.Atividades.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Atividade>> Post(Atividade atividade)
        {
            _context.Atividades.Add(atividade);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = atividade.Id }, atividade);
        }
    }
}
