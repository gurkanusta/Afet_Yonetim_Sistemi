namespace AfetYonetim.Application.Common.Interfaces;

public interface IJwtTokenService
{
    string GenerateAccessToken(Guid userId, string phone, string role);
    string GenerateRefreshToken();
    (Guid userId, string role) ValidateToken(string token);
    DateTime GetAccessTokenExpiry();
}
