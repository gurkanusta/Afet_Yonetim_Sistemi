using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.API.Middleware;

public class AnomalyDetectionMiddleware
{
    private readonly RequestDelegate _next;

    public AnomalyDetectionMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ICurrentUserService currentUser, IUserActivityLogger activityLogger)
    {
        currentUser.IpAddress = context.Connection.RemoteIpAddress?.ToString();
        currentUser.UserAgent = context.Request.Headers.UserAgent.ToString();

        if (currentUser.UserId != Guid.Empty)
        {
            await activityLogger.LogAsync(
                currentUser.UserId,
                context.Request.Path,
                null,
                currentUser.IpAddress,
                currentUser.UserAgent,
                null,
                null,
                "Success",
                CancellationToken.None);
        }

        await _next(context);
    }
}
