using FluentValidation;

namespace AfetYonetim.Application.Auth.Commands.SmsRequest;

public class SmsRequestValidator : AbstractValidator<SmsRequestCommand>
{
    public SmsRequestValidator()
    {
        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Telefon numarası zorunludur.")
            .Matches(@"^\+90[0-9]{10}$").WithMessage("Telefon numarası +90 ile başlamalı ve 12 haneli olmalıdır.");

        RuleFor(x => x.Role)
            .NotEmpty().WithMessage("Rol zorunludur.")
            .Must(r => r is "citizen" or "coordinator").WithMessage("Geçersiz rol. citizen veya coordinator olmalıdır.");
    }
}
