using System.Text.RegularExpressions;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.Nlp;

public partial class TfIdfNlpEngine : INlpEngine
{
    private static readonly HashSet<string> TurkishStopWords = new(StringComparer.OrdinalIgnoreCase)
    {
        "ve", "veya", "ile", "için", "bu", "şu", "o", "da", "de", "bir", "çok", "daha",
        "ama", "fakat", "lütfen", "var", "yok", "olan", "olanlar", "gibi", "kadar",
        "the", "a", "an", "is", "are", "was", "were", "in", "on", "at", "to", "for",
        "of", "and", "or", "but", "not", "with", "from", "by", "about", "as", "into",
        "through", "during", "before", "after", "above", "below", "between"
    };

    public string[] Tokenize(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            return Array.Empty<string>();

        var normalized = text.ToLowerInvariant();
        var tokens = TokenRegex().Split(normalized)
            .Select(t => t.Trim())
            .Where(t => t.Length > 1 && !TurkishStopWords.Contains(t))
            .ToArray();

        return tokens;
    }

    public double CalculateSimilarity(string text1, string text2)
    {
        var tokens1 = Tokenize(text1);
        var tokens2 = Tokenize(text2);

        if (tokens1.Length == 0 || tokens2.Length == 0)
            return 0;

        var allTokens = tokens1.Union(tokens2).ToArray();
        var vector1 = BuildTermFrequency(tokens1, allTokens);
        var vector2 = BuildTermFrequency(tokens2, allTokens);

        return CosineSimilarity(vector1, vector2);
    }

    public Dictionary<string, double> ComputeTfIdf(string text, IEnumerable<string> allDocuments)
    {
        var tokens = Tokenize(text);
        var docs = allDocuments as string[] ?? allDocuments.ToArray();
        var totalDocs = docs.Length + 1;

        var tfIdf = new Dictionary<string, double>();
        foreach (var token in tokens.Distinct())
        {
            var tf = (double)tokens.Count(t => t == token) / tokens.Length;
            var docsWithTerm = docs.Count(d => Tokenize(d).Contains(token)) + 1;
            var idf = Math.Log(totalDocs / (double)docsWithTerm);
            tfIdf[token] = tf * idf;
        }

        return tfIdf;
    }

    private static double[] BuildTermFrequency(string[] tokens, string[] vocabulary)
    {
        return vocabulary.Select(v => (double)tokens.Count(t => t == v) / tokens.Length).ToArray();
    }

    private static double CosineSimilarity(double[] vec1, double[] vec2)
    {
        var dotProduct = vec1.Zip(vec2, (a, b) => a * b).Sum();
        var magnitude1 = Math.Sqrt(vec1.Sum(x => x * x));
        var magnitude2 = Math.Sqrt(vec2.Sum(x => x * x));

        if (magnitude1 == 0 || magnitude2 == 0)
            return 0;

        return dotProduct / (magnitude1 * magnitude2);
    }

    [GeneratedRegex(@"[\s,.;:!?()\[\]{}""'\-_]+")]
    private static partial Regex TokenRegex();
}
