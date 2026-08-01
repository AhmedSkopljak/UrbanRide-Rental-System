using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace server.Migrations
{
    /// <inheritdoc />
    public partial class UpdateCarModelToAdmin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Cars_Users_OwnerId",
                table: "Cars");

            migrationBuilder.RenameColumn(
                name: "OwnerId",
                table: "Cars",
                newName: "AdminId");

            migrationBuilder.RenameColumn(
                name: "IsAvaliable",
                table: "Cars",
                newName: "IsAvailable");

            migrationBuilder.RenameIndex(
                name: "IX_Cars_OwnerId",
                table: "Cars",
                newName: "IX_Cars_AdminId");

            migrationBuilder.AddForeignKey(
                name: "FK_Cars_Users_AdminId",
                table: "Cars",
                column: "AdminId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Cars_Users_AdminId",
                table: "Cars");

            migrationBuilder.RenameColumn(
                name: "IsAvailable",
                table: "Cars",
                newName: "IsAvaliable");

            migrationBuilder.RenameColumn(
                name: "AdminId",
                table: "Cars",
                newName: "OwnerId");

            migrationBuilder.RenameIndex(
                name: "IX_Cars_AdminId",
                table: "Cars",
                newName: "IX_Cars_OwnerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Cars_Users_OwnerId",
                table: "Cars",
                column: "OwnerId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
