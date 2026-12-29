namespace Ekospoj.Model.DTO
{
    public class VisitStatsDTO
    {
        public VisitSummaryDTO Site { get; set; }
        public List<VisitSummaryDTO> Categories { get; set; }
    }

    public class VisitSummaryDTO
    {
        public string Name { get; set; }
        public int Today { get; set; }
        public int Last30Days { get; set; }
        public int Total { get; set; }
    }
}
