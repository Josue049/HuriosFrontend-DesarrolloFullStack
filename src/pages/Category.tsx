import { Navigate, useParams } from "react-router-dom";
import { CATEGORIES } from "../constants/categories";

/** Los enlaces antiguos /category/:id llevan al catálogo con la categoría seleccionada. */
export function Category() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const name = CATEGORIES[Number(categoryId) - 1];

  return <Navigate to={name ? `/products?category=${encodeURIComponent(name)}` : "/products"} replace />;
}
