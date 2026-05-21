using MediatR;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Application.Auth.Commands.Logout;

public record LogoutCommand(Guid UserId) : IRequest<Unit>;

public class LogoutCommandHandler : IRequestHandler<LogoutCommand, Unit>
{
    private readonly IRedisCacheService _cache;

    public LogoutCommandHandler(IRedisCacheService cache)
    {
        _cache = cache;
    }

    public async Task<Unit> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        await _cache.RemoveAsync($"user:{request.UserId}:tokens");
        return Unit.Value;
    }
}
