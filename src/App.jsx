import { useMemo, useState } from 'react'
import { useToasts } from './hooks/useToasts'
import { useTheme } from './hooks/useTheme'
import { useCart } from './hooks/useCart'
import { useCatalog } from './hooks/useCatalog'
import Header from './components/Header'
import ToastContainer from './components/ToastContainer'
import Catalog from './components/Catalog'
import ProductDetail from './components/ProductDetail'
import MobileCartBar from './components/MobileCartBar'
import CartDrawer from './components/CartDrawer'
import CheckoutModal from './components/CheckoutModal'
import Footer from './components/Footer'

const EMPTY_CUSTOMER = { nombre: '', telefono: '', direccion: '' }

export default function App() {
  const { toasts, addToast, removeToast } = useToasts()
  const { darkMode, toggleDarkMode } = useTheme()
  const catalog = useCatalog(addToast)
  const cart = useCart(addToast)

  // Filtros
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  // Modales
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showCheckoutModal, setShowCheckoutModal] = useState(false)

  // producto seleccionado
  const [selectedProductId, setSelectedProductId] = useState(null)
  const selectedProduct = catalog.products.find((p) => p.id === selectedProductId)

  // producto costo envio
  const shippingCost = cart.cart.length > 0 ? Number(catalog.shipping?.precio ?? 0) : 0
  const orderTotal = cart.cartSubtotal + shippingCost

  // Formulario de checkout
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER)
  const [location, setLocation] = useState(null) // { lat, lng } | null
  const [receipt, setReceipt] = useState(null) // File (imagen ya validada) | null

  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase()
    return catalog.products.filter((p) => {
      const matchesSearch =
        (p.nombre ?? '').toLowerCase().includes(query) ||
        (p.descripcion ?? '').toLowerCase().includes(query)
      const matchesCat = selectedCategory === 'Todas' || p.categoria === selectedCategory
      return matchesSearch && matchesCat
    })
  }, [catalog.products, searchQuery, selectedCategory])

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('Todas')
  }

  const openCheckoutModal = () => {
    setIsCartOpen(false)
    setShowCheckoutModal(true)
  }

  const handleSubmitOrder = async () => {
    const ok = await catalog.processOrder({
      cart: cart.cart,
      customer,
      location,
      receipt,
    })

    if (ok) {
      cart.clearCart()
      setCustomer(EMPTY_CUSTOMER)
      setShowCheckoutModal(false)
    }
  }


  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={catalog.categories}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenCart={() => setIsCartOpen(true)}
        totalCartItems={cart.totalCartItems}
      />

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          quantityInCart={cart.getCartQuantity(selectedProduct.id)}
          onAdd={cart.addToCart}
          onClose={() => setSelectedProductId(null)}
        />
      )}

      <ToastContainer toasts={toasts} onClose={removeToast} />

      <Catalog
        products={filteredProducts}
        getCartQuantity={cart.getCartQuantity}
        onAddToCart={cart.addToCart}
        onSelectProduct={(p) => setSelectedProductId(p.id)}
        onClearFilters={clearFilters}
      />

      <MobileCartBar
        totalCartItems={cart.totalCartItems}
        cartSubtotal={orderTotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart.cart}
        totalCartItems={cart.totalCartItems}
        cartSubtotal={cart.cartSubtotal}
        shippingCost={shippingCost}
        orderTotal={orderTotal}
        onUpdateQuantity={cart.updateQuantity}
        onRemove={cart.removeFromCart}
        onCheckout={openCheckoutModal}
      />

      <CheckoutModal
        isOpen={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        customer={customer}
        onCustomerChange={setCustomer}
        location={location}
        onLocationChange={setLocation}
        receipt={receipt}
        onReceiptChange={setReceipt}
        totalCartItems={cart.totalCartItems}
        cartSubtotal={orderTotal}
        isSubmitting={catalog.isSubmitting}
        onSubmit={handleSubmitOrder}
      />

      <Footer />
    </>
  )
}
