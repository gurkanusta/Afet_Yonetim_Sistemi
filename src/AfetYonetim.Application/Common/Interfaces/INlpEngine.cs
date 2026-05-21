namespace AfetYonetim.Application.Common.Interfaces;

public interface INlpEngine
{
    double CalculateSimilarity(string text1, string text2);
    string[] Tokenize(string text);
    Dictionary<string, double> ComputeTfIdf(string text, IEnumerable<string> allDocuments);
}
