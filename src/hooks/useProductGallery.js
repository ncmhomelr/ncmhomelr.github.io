import { useEffect, useMemo, useState } from 'react'

const PLACEHOLDER = 'https://placehold.co/400x480/EAE4DC/A89078?text=Producto'
const PLACEHOLDER_ERROR = 'https://placehold.co/400x480/EAE4DC/A89078?text=Sin+imagen'

// imagen_url es la principal; producto_imagenes contiene las adicionales.
export function useProductGallery(product) {
  const names = useMemo(() => {
    const extras = [...(product.producto_imagenes || [])]
      .sort((a, b) => a.posicion - b.posicion)
      .map((img) => img.nombre_archivo)
    return [product.imagen_url, ...extras].filter(Boolean)
  }, [product])

  const [index, setIndex] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    setIndex(0)
    setError(false)
  }, [product.id])

  const go = (i) => {
    setIndex((i + names.length) % names.length)
    setError(false)
  }

  const name = names[index]
  const src = error ? PLACEHOLDER_ERROR : name ? `/assets/${name}` : PLACEHOLDER

  return { names, index, src, go, onError: () => setError(true) }
}