using Microsoft.AspNetCore.Identity;

namespace api.Helpers
{
    // Mesajele de eroare ASP.NET Identity (parolă prea scurtă, utilizator existent etc.)
    // sunt implicit în engleză. Le suprascriem aici ca să apară în română în aplicație.
    // Se activează în Program.cs cu .AddErrorDescriber<RomanianIdentityErrorDescriber>().
    public class RomanianIdentityErrorDescriber : IdentityErrorDescriber
    {
        public override IdentityError DefaultError() =>
            new() { Code = nameof(DefaultError), Description = "A apărut o eroare necunoscută." };

        public override IdentityError DuplicateUserName(string userName) =>
            new() { Code = nameof(DuplicateUserName), Description = $"Numele de utilizator „{userName}” este deja folosit." };

        public override IdentityError DuplicateEmail(string email) =>
            new() { Code = nameof(DuplicateEmail), Description = $"Email-ul „{email}” este deja folosit." };

        public override IdentityError InvalidUserName(string? userName) =>
            new() { Code = nameof(InvalidUserName), Description = $"Numele de utilizator „{userName}” este invalid. Poate conține doar litere și cifre." };

        public override IdentityError InvalidEmail(string? email) =>
            new() { Code = nameof(InvalidEmail), Description = $"Email-ul „{email}” este invalid." };

        public override IdentityError PasswordTooShort(int length) =>
            new() { Code = nameof(PasswordTooShort), Description = $"Parola trebuie să aibă cel puțin {length} caractere." };

        public override IdentityError PasswordRequiresDigit() =>
            new() { Code = nameof(PasswordRequiresDigit), Description = "Parola trebuie să conțină cel puțin o cifră (0-9)." };

        public override IdentityError PasswordRequiresLower() =>
            new() { Code = nameof(PasswordRequiresLower), Description = "Parola trebuie să conțină cel puțin o literă mică (a-z)." };

        public override IdentityError PasswordRequiresUpper() =>
            new() { Code = nameof(PasswordRequiresUpper), Description = "Parola trebuie să conțină cel puțin o literă mare (A-Z)." };

        public override IdentityError PasswordRequiresNonAlphanumeric() =>
            new() { Code = nameof(PasswordRequiresNonAlphanumeric), Description = "Parola trebuie să conțină cel puțin un caracter special (ex. !, @, #)." };

        public override IdentityError PasswordRequiresUniqueChars(int uniqueChars) =>
            new() { Code = nameof(PasswordRequiresUniqueChars), Description = $"Parola trebuie să conțină cel puțin {uniqueChars} caractere diferite." };

        public override IdentityError PasswordMismatch() =>
            new() { Code = nameof(PasswordMismatch), Description = "Parolă incorectă." };

        public override IdentityError UserAlreadyInRole(string role) =>
            new() { Code = nameof(UserAlreadyInRole), Description = $"Utilizatorul are deja rolul „{role}”." };

        public override IdentityError UserNotInRole(string role) =>
            new() { Code = nameof(UserNotInRole), Description = $"Utilizatorul nu are rolul „{role}”." };
    }
}
