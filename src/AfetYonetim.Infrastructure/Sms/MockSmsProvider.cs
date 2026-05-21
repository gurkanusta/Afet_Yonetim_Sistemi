using Microsoft.Extensions.Logging;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.Sms;

public class MockSmsProvider : ISmsProvider
{
    private readonly ILogger<MockSmsProvider> _logger;

    public MockSmsProvider(ILogger<MockSmsProvider> logger)
    {
        _logger = logger;
    }

    public Task<bool> SendOtpAsync(string phone, string otp)
    {
        _logger.LogInformation("[SMS MOCK] OTP: {Otp} sent to phone: {Phone}", otp, phone);
        return Task.FromResult(true);
    }
}
