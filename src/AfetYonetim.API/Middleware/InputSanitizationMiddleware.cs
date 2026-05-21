using System.Net;
using System.Web;

namespace AfetYonetim.API.Middleware;

public class InputSanitizationMiddleware
{
    private readonly RequestDelegate _next;

    public InputSanitizationMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        if (context.Request.Headers.TryGetValue("X-Forwarded-For", out var forwarded))
        {
            // Validate forwarded IP
        }

        if (context.Request.QueryString.HasValue)
        {
            var sanitized = HttpUtility.HtmlEncode(context.Request.QueryString.Value);
            // Apply sanitization if needed
        }

        await _next(context);
    }
}
