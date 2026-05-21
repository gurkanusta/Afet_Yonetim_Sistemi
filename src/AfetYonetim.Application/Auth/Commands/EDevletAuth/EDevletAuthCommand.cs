using MediatR;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using RefreshTokenEntity = AfetYonetim.Domain.Entities.RefreshToken;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Auth.Commands.EDevletAuth;

public record EDevletAuthCommand(string Code, string State) : IRequest<AuthResponseDto>;

public class EDevletAuthCommandHandler : IRequestHandler<EDevletAuthCommand, AuthResponseDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IUnitOfWork _unitOfWork;

    public EDevletAuthCommandHandler(
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository,
        IJwtTokenService jwtTokenService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _jwtTokenService = jwtTokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthResponseDto> Handle(EDevletAuthCommand request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Code) || string.IsNullOrWhiteSpace(request.State))
            throw new ArgumentException("Geçersiz E-Devlet yetkilendirme kodu.");

        // Mock E-Devlet user info (production: call E-Devlet API + MERNIS)
        var mockTcNo = "12345678901";
        var mockName = "E-Devlet Kullanıcısı";
        var mockPhone = "+905551234567";

        var user = await _userRepository.GetByPhoneAsync(mockPhone, cancellationToken);

        if (user == null)
        {
            user = new User
            {
                Phone = mockPhone,
                Name = mockName,
                TcNo = mockTcNo,
                Role = "CITIZEN",
                ReputationScore = 50
            };
            await _userRepository.AddAsync(user, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Phone, user.Role);
        var refreshTokenStr = _jwtTokenService.GenerateRefreshToken();

        var refreshToken = new RefreshTokenEntity
        {
            UserId = user.Id,
            Token = refreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };
        await _refreshTokenRepository.AddAsync(refreshToken, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var userDto = new UserDto(user.Id, user.Name, user.Phone, user.TcNo, user.Role, user.ReputationScore);
        return new AuthResponseDto(accessToken, refreshTokenStr, userDto);
    }
}
