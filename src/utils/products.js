export function comparePopularity(a, b) {
  return (
    (b.totalSales || 0) - (a.totalSales || 0) ||
    (b.averageRating || 0) - (a.averageRating || 0) ||
    (b.reviewCount || 0) - (a.reviewCount || 0) ||
    (b.dateCreated?.getTime() || 0) - (a.dateCreated?.getTime() || 0) ||
    String(a.name).localeCompare(String(b.name), "ru")
  );
}

export function compareNewest(a, b) {
  return (
    (b.dateCreated?.getTime() || 0) - (a.dateCreated?.getTime() || 0) ||
    comparePopularity(a, b)
  );
}

export function comparePriceAsc(a, b) {
  const aPrice = a.price ?? Number.POSITIVE_INFINITY;
  const bPrice = b.price ?? Number.POSITIVE_INFINITY;
  return aPrice - bPrice || String(a.name).localeCompare(String(b.name), "ru");
}

export function comparePriceDesc(a, b) {
  const aPrice = a.price ?? Number.NEGATIVE_INFINITY;
  const bPrice = b.price ?? Number.NEGATIVE_INFINITY;
  return bPrice - aPrice || String(a.name).localeCompare(String(b.name), "ru");
}

export function sortProducts(products, sort) {
  const list = [...products];

  switch (sort) {
    case "new":
      return list.sort(compareNewest);
    case "price-asc":
      return list.sort(comparePriceAsc);
    case "price-desc":
      return list.sort(comparePriceDesc);
    case "name":
      return list.sort((a, b) => String(a.name).localeCompare(String(b.name), "ru"));
    case "popular":
    default:
      return list.sort(comparePopularity);
  }
}

export function matchesSearch(product, query) {
  const normalizedQuery = String(query || "").trim().toLowerCase();
  if (!normalizedQuery) return true;

  const haystack = [
    product.name,
    product.sku,
    product.shortDescription,
    product.description,
    ...(product.categoryNames || []),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}
