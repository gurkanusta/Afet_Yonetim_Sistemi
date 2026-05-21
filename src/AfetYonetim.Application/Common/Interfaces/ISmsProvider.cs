namespace AfetYonetim.Application.Common.Interfaces;

public interface ISmsProvider
{
    Task<bool> SendOtpAsync(string phone, string otp);
}
