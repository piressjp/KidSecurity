using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Cors;
using api.Data;
using api.Models;
using api.DTO.Requests;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [EnableCors]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            if (request.Email == "teste@teste.com" && request.Senha == "123456")
                return Ok(new { token = "fake-jwt-token" });

            return Unauthorized();
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Senha))
                return BadRequest(new { message = "Email e senha são obrigatórios." });

            var existing = await _context.Set<User>().FirstOrDefaultAsync(u => u.Email == request.Email);
            if (existing != null)
                return Conflict(new { message = "Email já cadastrado." });

            var user = new User
            {
                Nome = request.Nome ?? string.Empty,
                Email = request.Email,
                Senha = request.Senha,
                AccountType = request.AccountType ?? "responsavel"
            };

            _context.Set<User>().Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(Register), new { id = user.Id }, new { user.Id, user.Email, user.Nome, user.AccountType });
        }

    }
}
