using System.Net;
using System.Net.Mail;

namespace Ekospoj.Email
{
    public class EmailSender : IEmailSender
    {
        private readonly IConfiguration configuration;

        public EmailSender(IConfiguration configuration)
        {
            this.configuration = configuration;
        }

        public async Task SendEmailAsync(string subject, string message)
        {
            string address = Required("Email:Address");

            using var client = new SmtpClient("smtp.seznam.cz", 587)
            {
                EnableSsl = true,
                UseDefaultCredentials = false,
                Credentials = new NetworkCredential(address, Required("Email:Password"))
            };
            using var mail = new MailMessage(from: address, to: address, subject, message);

            await client.SendMailAsync(mail);
        }

        private string Required(string key) =>
            configuration[key] ?? throw new InvalidOperationException($"Missing configuration: {key}");
    }
}
