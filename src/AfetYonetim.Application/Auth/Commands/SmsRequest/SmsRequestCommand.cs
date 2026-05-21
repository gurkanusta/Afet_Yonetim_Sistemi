using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace AfetYonetim.Application.Auth.Commands.SmsRequest;

public record SmsRequestCommand(string Phone, string Role) : IRequest<SmsRequestResult>;

public record SmsRequestResult(string Message, int ExpiresIn);

public class SmsRequestCommandHandler : IRequestHandler<SmsRequestCommand, SmsRequestResult>
{
    private readonly IRedisCacheService _cache;
    private readonly ILogger<SmsRequestCommandHandler> _logger;

    public SmsRequestCommandHandler(IRedisCacheService cache, ILogger<SmsRequestCommandHandler> logger)
    {
        _cache = cache;
        _logger = logger;
    }

    public async Task<SmsRequestResult> Handle(SmsRequestCommand request, CancellationToken cancellationToken)
    {
        // Development: use fixed OTP "123456" for easier testing
        var otp = "123456";
        var key = $"otp:{request.Phone}";

        await _cache.SetAsync(key, otp, TimeSpan.FromMinutes(5));

        _logger.LogInformation("OTP {Otp} stored for {Phone}", otp, request.Phone);

        return new SmsRequestResult("OTP başarıyla gönderildi", 300);
    }
}
