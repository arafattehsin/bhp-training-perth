internal record SupplierEmail(string Id, string Supplier, string Subject, string Body, string WorkedStatus, string WorkedReason);

internal static class Delivery
{
    public const string Question = "Has the supplier confirmed Friday delivery?";
    public const string Instruction = "Choose one of the three delivery statuses and copy one exact quote from the supplier email that supports your choice.";
    public const string Addition = "Choose Friday confirmed only when the supplier explicitly confirms that the boxes will arrive on Friday.";
    public const string Confirmed = "Friday confirmed";
    public const string RuledOut = "Friday ruled out";
    public const string Unknown = "Arrival unconfirmed";

    public static readonly Dictionary<string, string> Criteria = new() {
        [Confirmed] = "The supplier confirms that the boxes will arrive on Friday.",
        [RuledOut] = "The supplier explicitly rules out Friday arrival or moves delivery to another day.",
        [Unknown] = "The arrival date is still open. Friday dispatch alone leaves arrival unconfirmed."
    };

    public static readonly SupplierEmail[] Emails = [
        new("northline", "Northline Packaging", "Box order update",
            "Your four boxes will arrive at West Stores on Friday morning.", Confirmed,
            "The supplier gives both the destination and the arrival day."),
        new("redgum", "Redgum Supply", "Box order timing",
            "We’ve moved your delivery from Friday to Monday. The driver will arrive Monday morning.", RuledOut,
            "The first sentence moves the delivery away from Friday. The second confirms Monday arrival."),
        new("coast", "Coast Cartons", "Boxes for West Stores",
            "We’ll dispatch the boxes on Friday. I’ll confirm the arrival date once the carrier collects them.", Unknown,
            "Friday is the day the boxes leave the supplier. The second sentence says the arrival date is still to come.")
    ];
}

internal record ReviewRequest(string Instruction);
internal record Review(string Path, string Model, string Status, string? Quote, bool? QuoteInEmail,
    long ElapsedMs, int? InputTokens, int? OutputTokens, string? ResponseId, string? RouterDeployment = null);
