export function carouselIndex(active, step, length) {
  return (active + step + length) % length;
}
