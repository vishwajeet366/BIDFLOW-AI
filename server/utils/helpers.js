/**
 * Helper utilities
 */

/**
 * Paginate a Mongoose query.
 * @param {Object} query - Mongoose query
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 */
const paginate = async (query, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    query.skip(skip).limit(limit),
    query.model.countDocuments(query.getFilter()),
  ]);

  return {
    data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

/**
 * Generate a random color hex for avatar fallbacks.
 */
const randomColor = () => {
  const colors = ['#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899'];
  return colors[Math.floor(Math.random() * colors.length)];
};

module.exports = { paginate, randomColor };
