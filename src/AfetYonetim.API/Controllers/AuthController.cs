using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AfetYonetim.Application.Auth.Commands.EDevletAuth;
using AfetYonetim.Application.Auth.Commands.SmsRequest;
using AfetYonetim.Application.Auth.Commands.SmsVerify;
using AfetYonetim.Application.Auth.Commands.RefreshToken;
using AfetYonetim.Application.Auth.Commands.Logout;
using AfetYonetim.API.Mapping;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Infrastructure.Auth;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuthController(IMediator mediator) => _mediator = mediator;

    [HttpPost("sms/request")]
    public async Task<IActionResult> SmsRequest([FromBody] FeSmsLoginPayload payload)
    {
        var command = new SmsRequestCommand(payload.Phone, "citizen");
        await _mediator.Send(command);
        return Ok(new { sent = true });
    }

    [HttpPost("sms/verify")]
    public async Task<IActionResult> SmsVerify([FromBody] FeOtpVerifyPayload payload,
        [FromServices] IUserRepository userRepo, [FromServices] IJwtTokenService jwt,
        [FromServices] IRefreshTokenRepository rtRepo, [FromServices] IUnitOfWork uow,
        [FromServices] IRedisCacheService cache)
    {
        var command = new SmsVerifyCommand(payload.Phone, payload.Code, "Vatandaş", null, "citizen");
        var result = await _mediator.Send(command);
        // Mark phone as verified so register endpoint works
        await cache.SetAsync($"otp:{payload.Phone}:verified", "true", TimeSpan.FromMinutes(10));
        return Ok(new { user = FrontendMapper.ToFeAuthUser(result.User), token = result.AccessToken });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] FeRegisterPayload payload,
        [FromServices] IUserRepository userRepo, [FromServices] IJwtTokenService jwt,
        [FromServices] IRefreshTokenRepository rtRepo, [FromServices] IUnitOfWork uow,
        [FromServices] IRedisCacheService cache)
    {
        // Verify OTP was completed (check Redis for verified phone)
        var otpKey = $"otp:{payload.Phone}";
        var verified = await cache.ExistsAsync(otpKey + ":verified");
        if (!verified) return BadRequest(new { message = "Lütfen önce telefon doğrulaması yapın." });
        await cache.RemoveAsync(otpKey + ":verified");

        var role = FrontendMapper.TrToEnRole.GetValueOrDefault(payload.IdentityType, "CITIZEN");

        var user = await userRepo.GetByPhoneAsync(payload.Phone);
        if (user == null)
        {
            user = new Domain.Entities.User
            {
                Phone = payload.Phone, Name = payload.FullName,
                Address = payload.Neighborhood, Role = role, ReputationScore = 50
            };
            await userRepo.AddAsync(user);
            await uow.SaveChangesAsync();
        }
        else
        {
            user.Name = payload.FullName; user.Address = payload.Neighborhood; user.Role = role;
            await userRepo.UpdateAsync(user);
            await uow.SaveChangesAsync();
        }

        var accessToken = jwt.GenerateAccessToken(user.Id, user.Phone, user.Role);
        var refreshTokenStr = jwt.GenerateRefreshToken();
        var rt = new Domain.Entities.RefreshToken { UserId = user.Id, Token = refreshTokenStr, ExpiresAt = DateTime.UtcNow.AddDays(7) };
        await rtRepo.AddAsync(rt);
        await uow.SaveChangesAsync();

        return Ok(new { user = FrontendMapper.ToFeAuthUser(user), token = accessToken });
    }

    [HttpPost("edevlet/exchange")]
    public async Task<IActionResult> EDevletExchange([FromBody] FeEDevletExchange payload)
    {
        var command = new EDevletAuthCommand(payload.Code, "");
        var result = await _mediator.Send(command);
        return Ok(new { user = FrontendMapper.ToFeAuthUser(result.User), token = result.AccessToken });
    }

    [HttpPost("logout")]
    [Authorize]
    public IActionResult Logout() => Ok(new { ok = true });

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenDto dto)
    {
        var command = new RefreshTokenCommand(dto.RefreshToken);
        var result = await _mediator.Send(command);
        return Ok(new { user = FrontendMapper.ToFeAuthUser(result.User), token = result.AccessToken });
    }
}

public record FeEDevletExchange(string Code);
