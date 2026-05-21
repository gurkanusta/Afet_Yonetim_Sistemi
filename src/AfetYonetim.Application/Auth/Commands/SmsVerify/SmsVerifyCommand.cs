using MediatR;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using RefreshTokenEntity = AfetYonetim.Domain.Entities.RefreshToken;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Auth.Commands.SmsVerify;

public record SmsVerifyCommand(string Phone, string Otp, string Name, string? Address, string Role) : IRequest<AuthResponseDto>;

public class SmsVerifyCommandHandler : IRequestHandler<SmsVerifyCommand, AuthResponseDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IRedisCacheService _cache;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IUnitOfWork _unitOfWork;

    public SmsVerifyCommandHandler(
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository,
        IRedisCacheService cache,
        IJwtTokenService jwtTokenService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _cache = cache;
        _jwtTokenService = jwtTokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthResponseDto> Handle(SmsVerifyCommand request, CancellationToken cancellationToken)
    {
        var key = $"otp:{request.Phone}";
        var storedOtp = await _cache.GetAsync(key);

        if (storedOtp == null || storedOtp != request.Otp)
            throw new UnauthorizedAccessException("Geçersiz veya süresi dolmuş OTP.");

        await _cache.RemoveAsync(key);

        var user = await _userRepository.GetByPhoneAsync(request.Phone, cancellationToken);
        var isNew = user == null;

        if (isNew)
        {
            user = new User
            {
                Phone = request.Phone,
                Name = request.Name,
                Address = request.Address,
                Role = request.Role.ToUpperInvariant(),
                ReputationScore = 50
            };
            await _userRepository.AddAsync(user, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
        else
        {
            user.Name = request.Name;
            if (request.Address != null) user.Address = request.Address;
            await _userRepository.UpdateAsync(user, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        if (user.IsBlacklisted)
            throw new UnauthorizedAccessException("Hesabınız engellenmiş durumda. Lütfen yönetici ile iletişime geçin.");

        var role = user.Role.ToUpperInvariant() switch
        {
            "COORDINATOR" => "COORDINATOR",
            "ADMIN" => "ADMIN",
            _ => "CITIZEN"
        };

        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Phone, role);
        var refreshTokenStr = _jwtTokenService.GenerateRefreshToken();

        var refreshToken = new RefreshTokenEntity
        {
            UserId = user.Id,
            Token = refreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };
        await _refreshTokenRepository.AddAsync(refreshToken, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var userDto = new UserDto(user.Id, user.Name, user.Phone, user.TcNo, role, user.ReputationScore);

        return new AuthResponseDto(accessToken, refreshTokenStr, userDto);
    }
}
