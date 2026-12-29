using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace Ekospoj.Data
{
    /// <summary>
    /// Number of views of one thing on one day. Holds nothing about the visitor.
    /// New kinds of views only need a new value in <see cref="VisitType"/>, not a database change.
    /// </summary>
    [PrimaryKey(nameof(Date), nameof(Type), nameof(ItemId))]
    public class VisitCount
    {
        /// <summary>Day in Czech time.</summary>
        public DateOnly Date { get; set; }

        /// <summary>One of <see cref="VisitType"/>.</summary>
        [MaxLength(20)]
        public string Type { get; set; }

        /// <summary>
        /// Id of the category for <see cref="VisitType.Category"/>, 0 for <see cref="VisitType.Site"/>.
        /// Not a foreign key, so the numbers survive when the item is deleted.
        /// </summary>
        public long ItemId { get; set; }

        public int Views { get; set; }
    }

    public static class VisitType
    {
        public const string Site = "site";
        public const string Category = "category";
    }
}
