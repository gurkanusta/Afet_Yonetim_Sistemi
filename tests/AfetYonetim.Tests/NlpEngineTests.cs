using AfetYonetim.Infrastructure.Nlp;
using FluentAssertions;

namespace AfetYonetim.Tests;

public class NlpEngineTests
{
    private readonly TfIdfNlpEngine _nlpEngine = new();

    [Fact]
    public void Tokenize_RemovesStopWords()
    {
        var tokens = _nlpEngine.Tokenize("acil su ihtiyacı var");

        tokens.Should().Contain("acil");
        tokens.Should().Contain("su");
        tokens.Should().Contain("ihtiyacı");
        tokens.Should().NotContain("var");
    }

    [Theory]
    [InlineData("acil su ihtiyacı var", "acil su lazım", 0.2)]     // Some similarity (acil + su match)
    [InlineData("acil su ihtiyacı var", "acil su gerekiyor", 0.2)] // Similar
    [InlineData("yemek lazım gıda", "barınma ihtiyacı var", 0.0)]   // Different
    public void CalculateSimilarity_ReturnsExpectedRange(string text1, string text2, double minExpected)
    {
        var similarity = _nlpEngine.CalculateSimilarity(text1, text2);
        similarity.Should().BeGreaterOrEqualTo(minExpected);
    }
}
