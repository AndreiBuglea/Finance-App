using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.Stock.Comment;
using api.Helpers;
using api.Interfaces;
using api.Mappers;
using api.Models;
using Microsoft.EntityFrameworkCore;

namespace api.Repository
{
    public class CommentRepository : ICommentRepository
    {
        private readonly ApplicationDBContext _context;
        
        public CommentRepository(ApplicationDBContext context)
        {
            _context = context;

        }

        public async Task<Comment> CreateAsync(Comment commentModel)
        {
            await _context.Comments.AddAsync(commentModel);
            await _context.SaveChangesAsync();
            return commentModel;
        }

        public async Task<Comment?> DeleteAsync(int id)
        {
            var comment = await _context.Comments.FirstOrDefaultAsync(x => x.Id==id);

            if (comment == null)
            {
                return null;
            }
            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();
            return comment;
        }

        public async Task<List<Comment>> GetAllAsync(CommentQueryObject queryObject)
        {
            var comments = _context.Comments.Include(a => a.appUser).AsQueryable();

            if (!string.IsNullOrWhiteSpace(queryObject.Symbol))
            {
                comments = comments.Where(s => s.Stock.Symbom == queryObject.Symbol);
            }
            ;

            if (queryObject.IsDescending==true)
            {
            
                comments =  comments.OrderByDescending(s => s.CreatedOn);
                
            }

            return await comments.ToListAsync();
            
        }

        public async Task<Comment?> GetByIdAsync(int id)
        {
            return await _context.Comments.Include(a=>a.appUser).FirstOrDefaultAsync(x => x.Id == id);

        }

        public async Task<Comment?> UpdateAsync(int id, Comment commentModel)
        {
            var existingcomment = await _context.Comments.FindAsync(id);

            if (existingcomment == null)
            {
                return null;
            }

            existingcomment.Title = commentModel.Title;
            existingcomment.Content = commentModel.Content;

            await _context.SaveChangesAsync();
            return existingcomment;
        }
    }
}