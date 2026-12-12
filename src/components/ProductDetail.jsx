import { useEffect } from 'react'
import { formatCurrency } from '../lib/format'
import { useProductGallery } from '../hooks/useProductGallery'
import { StockBadge } from './ProductCard'

export default function ProductDetail({ product, quantityInCart, onAdd, onClose }) {
  const { names, index, src, go, onError } = useProductGallery(product)

  // Cerrar con Escape y bloquear el scroll de la página de fondo
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const prevOverflow = document.body.style.overflow
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const outOfStock = product.stock === 0
  const atLimit = quantityInCart >= product.stock
  const canAdd = product.stock > 0 && !atLimit

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.nombre}
      className="fixed inset-0 z-50 overflow-y-auto bg-white dark:bg-stone-900"
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="fixed top-4 right-4 z-10 w-10 h-10 rounded-full bg-stone-900/80 dark:bg-stone-100/90 text-stone-50 dark:text-stone-900 hover:bg-stone-900 dark:hover:bg-stone-100 flex items-center justify-center"
      >
        <i className="fa-solid fa-xmark" />
      </button>

      <div className="md:grid md:grid-cols-[40%_60%] min-h-full">
        {/* Galería */}
        <div className="flex flex-col h-[55vh] md:h-screen md:sticky md:top-0 bg-cream-200 dark:bg-stone-800 pt-6">
          <div className="relative flex-1 min-h-0">
            <img
              src={src}
              alt={product.nombre}
              onError={onError}
              className="absolute inset-0 w-full h-full object-contain"
            />

            {names.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Imagen anterior"
                  onClick={() => go(index - 1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-1.5 text-white hover:bg-black/80"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Imagen siguiente"
                  onClick={() => go(index + 1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-1.5 text-white hover:bg-black/80"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {names.length > 1 && (
            <div className="flex justify-center gap-2 p-3 overflow-x-auto">
              {names.map((name, i) => (
                <button
                  key={`${name}-${i}`}
                  type="button"
                  aria-label={`Ver imagen ${i + 1}`}
                  onClick={() => go(i)}
                  className={`w-14 h-16 shrink-0 border-2 transition-opacity ${
                    i === index
                      ? 'border-stone-800 dark:border-stone-100'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={`/assets/${name}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información */}
        <div className="flex flex-col justify-center gap-6 p-6 sm:p-10 lg:p-16">
          <div>
            <p className="badge-category mb-2">{product.categoria}</p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-800 dark:text-stone-100 tracking-tight">
              {product.nombre}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold text-stone-900 dark:text-stone-50 tracking-tight">
              {formatCurrency(product.precio)}
            </span>
            <StockBadge stock={product.stock} />
          </div>

          {product.descripcion && (
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed whitespace-pre-line">
              {product.descripcion}
            </p>
          )}

          <div className="pt-6 border-t border-stone-100 dark:border-stone-800 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onAdd(product)}
              disabled={!canAdd}
              className={`flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-150 ${
                canAdd
                  ? 'btn-primary'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-600 cursor-not-allowed'
              }`}
            >
              <i className="fa-solid fa-plus text-xs" />
              {outOfStock ? 'Agotado' : atLimit ? 'Límite de stock alcanzado' : 'Agregar al carrito'}
            </button>

            {quantityInCart > 0 && (
              <p className="text-xs text-stone-500 dark:text-stone-400 text-center">
                Tenés {quantityInCart} en el carrito
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}