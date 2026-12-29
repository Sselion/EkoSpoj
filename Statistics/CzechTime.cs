namespace Ekospoj.Statistics
{
    public static class CzechTime
    {
        // The Windows name of the Prague time zone; it works on every Windows hosting.
        private static readonly TimeZoneInfo zone = TimeZoneInfo.FindSystemTimeZoneById("Central Europe Standard Time");

        /// <summary>Today in the Czech Republic, whatever time zone the server uses.</summary>
        public static DateOnly Today =>
            DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, zone));
    }
}
