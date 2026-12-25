using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ekospoj.Migrations
{
    /// <inheritdoc />
    public partial class FixDb : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ContactProject");

            migrationBuilder.AddColumn<long>(
                name: "ProjectId",
                table: "Contacts",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.CreateIndex(
                name: "IX_Contacts_ProjectId",
                table: "Contacts",
                column: "ProjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_Contacts_Projects_ProjectId",
                table: "Contacts",
                column: "ProjectId",
                principalTable: "Projects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Contacts_Projects_ProjectId",
                table: "Contacts");

            migrationBuilder.DropIndex(
                name: "IX_Contacts_ProjectId",
                table: "Contacts");

            migrationBuilder.DropColumn(
                name: "ProjectId",
                table: "Contacts");

            migrationBuilder.CreateTable(
                name: "ContactProject",
                columns: table => new
                {
                    ContactsId = table.Column<long>(type: "bigint", nullable: false),
                    ProjectsId = table.Column<long>(type: "bigint", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ContactProject", x => new { x.ContactsId, x.ProjectsId });
                    table.ForeignKey(
                        name: "FK_ContactProject_Contacts_ContactsId",
                        column: x => x.ContactsId,
                        principalTable: "Contacts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ContactProject_Projects_ProjectsId",
                        column: x => x.ProjectsId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_ContactProject_ProjectsId",
                table: "ContactProject",
                column: "ProjectsId");
        }
    }
}
