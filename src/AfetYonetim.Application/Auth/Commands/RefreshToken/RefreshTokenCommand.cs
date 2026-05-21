using MediatR;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Interfaces;
using RefreshTokenEntity = AfetYonetim.Domain.Entities.RefreshToken;

namespace AfetYonetim.Application.Auth.Commands.RefreshToken;

public record RefreshTokenCommand(string Token) : IRequest<AuthResponseDto>;

public class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, AuthResponseDto>
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IUnitOfWork _unitOfWork;

    public RefreshTokenCommandHandler(
        IRefreshTokenRepository refreshTokenRepository,
        IUserRepository userRepository,
        IJwtTokenService jwtTokenService,
        IUnitOfWork unitOfWork)
    {
        _refreshTokenRepository = refreshTokenRepository;
        _userRepository = userRepository;
        _jwtTokenService = jwtTokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthResponseDto> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        var existingRefreshToken = await _refreshTokenRepository.GetByTokenAsync(request.Token, cancellationToken)
            ?? throw new UnauthorizedAccessException("Geçersiz refresh token.");

        if (existingRefreshToken.ExpiresAt < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Refresh token süresi dolmuş.");

        existingRefreshToken.IsRevoked = true;
        existingRefreshToken.RevokedAt = DateTime.UtcNow;
        await _refreshTokenRepository.UpdateAsync(existingRefreshToken, cancellationToken);

        var user = await _userRepository.GetByIdAsync(existingRefreshToken.UserId, cancellationToken)
            ?? throw new UnauthorizedAccessException("Kullanıcı bulunamadı.");

        var role = user.Role.ToUpperInvariant() switch
        {
            "COORDINATOR" => "COORDINATOR",
            "ADMIN" => "ADMIN",
            _ => "CITIZEN"
        };

        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Phone, role);
        var refreshTokenStr = _jwtTokenService.GenerateRefreshToken();

        var newRefreshToken = new RefreshTokenEntity
        {
            UserId = user.Id,
            Token = refreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };
        await _refreshTokenRepository.AddAsync(newRefreshToken, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var userDto = new UserDto(user.Id, user.Name, user.Phone, user.TcNo, role, user.ReputationScore);
        return new AuthResponseDto(accessToken, refreshTokenStr, userDto);
    }
}
