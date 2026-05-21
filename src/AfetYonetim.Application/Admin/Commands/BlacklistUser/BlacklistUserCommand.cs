using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Admin.Commands.BlacklistUser;

public record BlacklistUserCommand(Guid UserId, string Reason, long ExpiresIn) : IRequest<Unit>;

public class BlacklistUserCommandHandler : IRequestHandler<BlacklistUserCommand, Unit>
{
    private readonly IUserRepository _userRepository;
    private readonly IBlacklistRepository _blacklistRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;

    public BlacklistUserCommandHandler(
        IUserRepository userRepository,
        IBlacklistRepository blacklistRepository,
        IRefreshTokenRepository refreshTokenRepository,
        IUserActivityLogger activityLogger,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _blacklistRepository = blacklistRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _activityLogger = activityLogger;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(BlacklistUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Kullanıcı bulunamadı.");

        user.IsBlacklisted = true;
        await _userRepository.UpdateAsync(user, cancellationToken);

        await _refreshTokenRepository.RevokeAllUserTokensAsync(request.UserId, cancellationToken);

        var blacklist = new Blacklist
        {
            UserId = request.UserId,
            Reason = request.Reason,
            ExpiresAt = DateTime.UtcNow.AddSeconds(request.ExpiresIn)
        };
        await _blacklistRepository.AddAsync(blacklist, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "BlacklistUser", null, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        return Unit.Value;
    }
}
