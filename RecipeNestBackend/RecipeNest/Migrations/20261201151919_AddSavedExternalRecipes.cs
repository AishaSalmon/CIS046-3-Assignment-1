using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RecipeNest.Migrations
{
    /// <inheritdoc />
    public partial class AddSavedExternalRecipes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SavedExternalRecipes",
                columns: table => new
                {
                    SavedExternalRecipeId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ExternalRecipeId = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    Provider = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    RecipeTitle = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(2048)", maxLength: 2048, nullable: true),
                    SavedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SavedExternalRecipes", x => x.SavedExternalRecipeId);
                    table.ForeignKey(
                        name: "FK_SavedExternalRecipes_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_SavedExternalRecipes_UserId_Provider_ExternalRecipeId",
                table: "SavedExternalRecipes",
                columns: new[] { "UserId", "Provider", "ExternalRecipeId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SavedExternalRecipes");
        }
    }
}
