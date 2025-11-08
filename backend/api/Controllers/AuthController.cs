using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Cors;
using api.Data;
using api.Models;
using api.DTO.Requests;
using api.DTO.Responses;
using api.Services;
using BCrypt.Net;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [EnableCors]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly JwtService _jwtService;

        public AuthController(AppDbContext context, JwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Senha))
                return BadRequest(new { message = "Email e senha são obrigatórios." });

            // Buscar apenas campos necessários para evitar SELECT de colunas ausentes
            var user = await _context.Users
                .AsNoTracking()
                .Where(u => u.Email == request.Email)
                .Select(u => new { u.Id, u.Email, u.Nome, u.Senha, u.AccountType })
                .FirstOrDefaultAsync();
            
            if (user == null)
                return Unauthorized(new { message = "Email ou senha inválidos." });

            // Verificar senha com BCrypt
            if (!BCrypt.Net.BCrypt.Verify(request.Senha, user.Senha))
                return Unauthorized(new { message = "Email ou senha inválidos." });

            // Gerar token JWT
            var token = _jwtService.GenerateToken(user.Id, user.Email, user.AccountType);

            var response = new LoginResponse
            {
                Token = token,
                UserId = user.Id,
                Email = user.Email,
                Nome = user.Nome,
                AccountType = user.AccountType
            };

            return Ok(response);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Senha))
                return BadRequest(new { message = "Email e senha são obrigatórios." });

            if (string.IsNullOrWhiteSpace(request.Nome))
                return BadRequest(new { message = "Nome é obrigatório." });

            // Verificar existência sem carregar entidade completa
            var existing = await _context.Users.AsNoTracking().AnyAsync(u => u.Email == request.Email);
            if (existing)
                return Conflict(new { message = "Email já cadastrado." });

            // Hash da senha com BCrypt
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Senha);

            var user = new User
            {
                Nome = request.Nome,
                Email = request.Email,
                Senha = hashedPassword,
                AccountType = request.AccountType ?? "responsavel"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var response = new UserResponse
            {
                Id = user.Id,
                Email = user.Email,
                Nome = user.Nome,
                AccountType = user.AccountType
            };

            return CreatedAtAction(nameof(Register), new { id = user.Id }, response);
        }
    }
}
