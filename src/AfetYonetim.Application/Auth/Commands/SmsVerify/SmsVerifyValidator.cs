using FluentValidation;

namespace AfetYonetim.Application.Auth.Commands.SmsVerify;

public class SmsVerifyValidator : AbstractValidator<SmsVerifyCommand>
{
    public SmsVerifyValidator()
    {
        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Telefon numarası zorunludur.")
            .Matches(@"^\+90[0-9]{10}$").WithMessage("Telefon numarası +90 ile başlamalı ve 12 haneli olmalıdır.");

        RuleFor(x => x.Otp)
            .NotEmpty().WithMessage("OTP zorunludur.")
            .Length(6).WithMessage("OTP 6 haneli olmalıdır.");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("İsim zorunludur.")
            .MaximumLength(255).WithMessage("İsim en fazla 255 karakter olabilir.");

        RuleFor(x => x.Role)
            .NotEmpty().WithMessage("Rol zorunludur.");
    }
}
