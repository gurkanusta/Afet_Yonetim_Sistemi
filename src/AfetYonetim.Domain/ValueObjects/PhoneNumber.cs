using System.Text.RegularExpressions;

namespace AfetYonetim.Domain.ValueObjects;

public partial class PhoneNumber
{
    public string Value { get; }

    public PhoneNumber(string value)
    {
        if (!IsValid(value))
            throw new ArgumentException("Geçersiz telefon numarası formatı. +90 ile başlamalı ve 12 haneli olmalıdır.", nameof(value));

        Value = value;
    }

    public static bool IsValid(string value) => PhoneRegex().IsMatch(value);

    [GeneratedRegex(@"^\+90[0-9]{10}$")]
    private static partial Regex PhoneRegex();

    public override bool Equals(object? obj) =>
        obj is PhoneNumber other && Value == other.Value;

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value;
}
