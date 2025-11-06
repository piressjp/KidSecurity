using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class CreateLembretes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Status",
                table: "Atividades",
                newName: "Titulo");

            migrationBuilder.RenameColumn(
                name: "Nome",
                table: "Atividades",
                newName: "DataCriacao");

            migrationBuilder.AddColumn<bool>(
                name: "Concluida",
                table: "Atividades",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "FilhoId",
                table: "Atividades",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "ResponsavelId",
                table: "Atividades",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "Lembretes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Titulo = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    Descricao = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: true),
                    DataCriacao = table.Column<DateTime>(type: "TEXT", nullable: false),
                    DataLembrete = table.Column<DateTime>(type: "TEXT", nullable: true),
                    FilhoId = table.Column<int>(type: "INTEGER", nullable: false),
                    ResponsavelId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Lembretes", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Atividades_FilhoId",
                table: "Atividades",
                column: "FilhoId");

            migrationBuilder.CreateIndex(
                name: "IX_Atividades_ResponsavelId",
                table: "Atividades",
                column: "ResponsavelId");

            migrationBuilder.AddForeignKey(
                name: "FK_Atividades_Users_FilhoId",
                table: "Atividades",
                column: "FilhoId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Atividades_Users_ResponsavelId",
                table: "Atividades",
                column: "ResponsavelId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Atividades_Users_FilhoId",
                table: "Atividades");

            migrationBuilder.DropForeignKey(
                name: "FK_Atividades_Users_ResponsavelId",
                table: "Atividades");

            migrationBuilder.DropTable(
                name: "Lembretes");

            migrationBuilder.DropIndex(
                name: "IX_Atividades_FilhoId",
                table: "Atividades");

            migrationBuilder.DropIndex(
                name: "IX_Atividades_ResponsavelId",
                table: "Atividades");

            migrationBuilder.DropColumn(
                name: "Concluida",
                table: "Atividades");

            migrationBuilder.DropColumn(
                name: "FilhoId",
                table: "Atividades");

            migrationBuilder.DropColumn(
                name: "ResponsavelId",
                table: "Atividades");

            migrationBuilder.RenameColumn(
                name: "Titulo",
                table: "Atividades",
                newName: "Status");

            migrationBuilder.RenameColumn(
                name: "DataCriacao",
                table: "Atividades",
                newName: "Nome");
        }
    }
}
