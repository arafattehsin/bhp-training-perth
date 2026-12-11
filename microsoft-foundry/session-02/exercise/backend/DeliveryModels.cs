#pragma warning disable OPENAI001, SCME0001
using System.ClientModel;
using System.ClientModel.Primitives;
using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text.Json;
using Azure.Core;
using Azure.Identity;
using OpenAI;
using OpenAI.Responses;

internal sealed class DeliveryModels
{
    private const string Scope = "https://cognitiveservices.azure.com/.default";
    private static readonly BinaryData Schema = BinaryData.FromObjectAsJson(new {
        type = "object",
        properties = new {
            status = new { type = "string", @enum = Delivery.Criteria.Keys },
            quote = new { type = "string", description = "One exact, continuous quote from the supplier email." }
        },
        required = new[] { "status", "quote" },
        additionalProperties = false
    });
    private readonly AzureCliCredential credential = new();
    private readonly HttpClient http;
    private readonly ResponsesClient responses;
    private readonly Uri decisionUri;
    private readonly string chat;
    private readonly string router;
    private readonly string decision;

    public DeliveryModels(IConfiguration config, HttpClient http)
    {
        this.http = http;
        var project = new Uri(config["FOUNDRY_PROJECT_ENDPOINT"]!);
        chat = config["FOUNDRY_MODEL_DEPLOYMENT"] ?? "chat";
        router = config["FOUNDRY_ROUTER_DEPLOYMENT"] ?? "auto";
        decision = config["FOUNDRY_DECISION_DEPLOYMENT"] ?? "delivery-decision";
        responses = new OpenAIClient(new BearerTokenPolicy(credential, Scope),
            new OpenAIClientOptions { Endpoint = new(project, "/openai/v1/") }).GetResponsesClient();
        decisionUri = new(project, "/providers/microsoft/v1/systemone");
    }

    public async Task<Review> AskAsync(SupplierEmail email, string path, string instruction, CancellationToken ct)
    {
        var timer = Stopwatch.StartNew();
        if (path == "decision") return await DecideAsync(email, timer, ct);

        var deployment = path == "router" ? router : chat;
        var options = new CreateResponseOptions {
            Model = deployment, Instructions = instruction,
            InputItems = { ResponseItem.CreateUserMessageItem($"{Delivery.Question}\n\n{email.Body}") },
            TextOptions = new() { TextFormat = ResponseTextFormat.CreateJsonSchemaFormat("delivery_review", Schema, jsonSchemaIsStrict: true) },
            StoredOutputEnabled = false, MaxOutputTokenCount = 1024
        };
        var transport = new RequestOptions { CancellationToken = ct };
        if (path == "router")
        {
            transport.SetHeader("Foundry-Features", "ModelRouterControls=V1Preview");
            options.Patch.Set("$.routing_config"u8, BinaryData.FromObjectAsJson(new { require_parameters = true }));
        }
        using BinaryContent body = options;
        var call = await responses.CreateResponseAsync(body, transport);
        var result = (ResponseResult)call;
        if (result.Status != ResponseStatus.Completed) throw new InvalidDataException();
        using var doc = JsonDocument.Parse(result.GetOutputText());
        var status = ReadStatus(doc.RootElement.GetProperty("status"));
        var quote = doc.RootElement.GetProperty("quote").GetString();
        if (string.IsNullOrWhiteSpace(quote)) throw new InvalidDataException();
        var model = result.Model;
        if (string.IsNullOrEmpty(model) || model == deployment)
        {
            if (call.GetRawResponse().Headers.TryGetValue("x-ms-served-model", out var served) && !string.IsNullOrWhiteSpace(served))
                model = served;
            else model = $"Underlying model unreported (requested {deployment})";
        }
        return new(path, model, status, quote, email.Body.Contains(quote, StringComparison.Ordinal),
            timer.ElapsedMilliseconds, result.Usage?.InputTokenCount, result.Usage?.OutputTokenCount, result.Id,
            path == "router" ? deployment : null);
    }

    private async Task<Review> DecideAsync(SupplierEmail email, Stopwatch timer, CancellationToken ct)
    {
        var token = await credential.GetTokenAsync(new TokenRequestContext([Scope]), ct);
        using var request = new HttpRequestMessage(HttpMethod.Post, decisionUri);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);
        request.Content = JsonContent.Create(new {
            model = decision, state = email.Body,
            questions = new { status = new { type = "choice", instructions = Delivery.Question, criteria = Delivery.Criteria } }
        });
        // The Decision endpoint requires Content-Length and rejects chunked requests.
        await request.Content.LoadIntoBufferAsync(ct);
        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
        var root = doc.RootElement;
        var answer = root.GetProperty("answers").GetProperty("status");
        if (answer.GetProperty("type").GetString() != "choice") throw new InvalidDataException();
        var status = ReadStatus(answer.GetProperty("choice"));
        var model = root.GetProperty("model").GetString();
        if (string.IsNullOrWhiteSpace(model)) throw new InvalidDataException();
        int? input = null, output = null;
        if (root.TryGetProperty("usage", out var usage) && usage.ValueKind == JsonValueKind.Object)
        {
            if (usage.TryGetProperty("input_tokens", out var i) && i.TryGetInt32(out var n)) input = n;
            if (usage.TryGetProperty("output_tokens", out var o) && o.TryGetInt32(out var m)) output = m;
        }
        return new("decision", model, status, null, null, timer.ElapsedMilliseconds, input, output,
            root.TryGetProperty("id", out var id) ? id.GetString() : null);
    }

    private static string ReadStatus(JsonElement field)
    {
        var status = field.GetString();
        if (status is null || !Delivery.Criteria.ContainsKey(status)) throw new InvalidDataException();
        return status;
    }
}
