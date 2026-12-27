module.exports.pageNumber = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? Math.min(page, 10000) : 1;
};

module.exports.pageCount = (total, size) => Math.max(1, Math.ceil(total / size));