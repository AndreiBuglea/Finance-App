using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.Stock.Comment
{
    public class UpdateCommentRequestDto
    {
        [Required]
        [MinLength(5, ErrorMessage = "Titlul trebuie să aibă cel puțin 5 caractere")]
        [MaxLength(280, ErrorMessage ="Titlul nu poate avea peste 280 de caractere")]
        public string Title { get; set; } = string.Empty;
        [Required]
        [MinLength(5, ErrorMessage = "Conținutul trebuie să aibă cel puțin 5 caractere")]
        [MaxLength(280, ErrorMessage ="Conținutul nu poate avea peste 280 de caractere")]
        public string Content { get; set; } = string.Empty;
    }
}