
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  async function fetchProducts() {
    try {
      const query = `
        {
          products(search: "", pageSize: 50, currentPage: 1) {
            total_count
            items {
              name
              sku
              small_image { url }
              price_range {
                minimum_price {
                  regular_price { value currency }
                }
              }
            }
          }
        }
      `

      const response = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ query })
      })

      const data = await response.json()
      if (data.errors) throw new Error(data.errors[0].message)

      setProducts(data.data.products.items)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
    const interval = setInterval(fetchProducts, 10000)
    return () => clearInterval(interval)
  }, [])

  const filteredProducts = products.filter(product =>
    `${product.name} ${product.sku}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function addToCart(product) {
    setCart(current => {
      const existing = current.find(item => item.sku === product.sku)

      if (existing) {
        return current.map(item =>
          item.sku === product.sku
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...current, { ...product, quantity: 1 }]
    })
  }

  function changeQuantity(sku, amount) {
    setCart(current =>
      current
        .map(item =>
          item.sku === sku
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const cartTotal = cart.reduce((sum, item) => {
    return sum + item.price_range.minimum_price.regular_price.value * item.quantity
  }, 0)

  return (
    <div className="store">

      <div className="topbar">
        Welcome to our online store
      </div>

      <header className="header">
        <a className="brand" href="#">MAGENTO<span>STORE</span></a>

        <div className="search">
          <input
            type="text"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button>Search</button>
        </div>

        <button className="cart-button" onClick={() => setCartOpen(true)}>
          🛒 Cart ({cartCount})
        </button>
      </header>

      <nav className="nav">
        <a href="#">Home</a>
        <a href="#products">All Products</a>
        <a href="#about">About Us</a>
      </nav>

      <section className="hero">
        <div>
          <span className="hero-label">WELCOME TO OUR STORE</span>
          <h1>Find What You<br />Love. Shop Online.</h1>
          <p>Discover our latest products at great prices.</p>
          <a href="#products" className="shop-button">Shop Now →</a>
        </div>
        <div className="hero-icon">🛍️</div>
      </section>

      <main id="products" className="main">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Featured Products</h2>
          </div>
          <span className="product-count">
            {filteredProducts.length} products
          </span>
        </div>

        {loading && <p className="message">Loading products...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <div className="product-grid">
            {filteredProducts.map(product => {
              const price = product.price_range.minimum_price.regular_price

              return (
                <article className="product-card" key={product.sku}>
                  <button
                    className="image-area"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <img
                      src={product.small_image?.url}
                      alt={product.name}
                    />
                  </button>

                  <div className="product-info">
                    <span className="sku">SKU: {product.sku}</span>
                    <h3>{product.name}</h3>

                    <div className="product-bottom">
                      <strong>{price.currency} {price.value}</strong>
                      <button
                        className="add-button"
                        onClick={() => addToCart(product)}
                      >
                        Add +
                      </button>
                    </div>

                    <button
                      className="details-link"
                      onClick={() => setSelectedProduct(product)}
                    >
                      View details
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="message">No products found. Try another search.</p>
        )}
      </main>

      <section id="about" className="features">
        <div>🚚 <strong>Easy Shopping</strong><span>Browse products online</span></div>
        <div>🔄 <strong>Live Products</strong><span>Connected to Magento</span></div>
        <div>🔒 <strong>Secure Platform</strong><span>Powered by Magento</span></div>
      </section>

      <footer className="footer">
        <a className="brand" href="#">MAGENTO<span>STORE</span></a>
        <p>Powered by React and Magento</p>
        <small>© 2026 My Magento Store</small>
      </footer>

      {selectedProduct && (
        <div className="overlay" onClick={() => setSelectedProduct(null)}>
          <div className="detail-modal" onClick={e => e.stopPropagation()}>
            <button
              className="close"
              onClick={() => setSelectedProduct(null)}
            >×</button>

            <img src={selectedProduct.small_image?.url} alt={selectedProduct.name} />
            <div>
              <span className="sku">SKU: {selectedProduct.sku}</span>
              <h2>{selectedProduct.name}</h2>
              <h3>
                {selectedProduct.price_range.minimum_price.regular_price.currency}
                {' '}
                {selectedProduct.price_range.minimum_price.regular_price.value}
              </h3>
              <button
                className="add-button large"
                onClick={() => addToCart(selectedProduct)}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="cart-panel" onClick={e => e.stopPropagation()}>
            <div className="cart-heading">
              <h2>Your Shopping Cart</h2>
              <button className="close" onClick={() => setCartOpen(false)}>×</button>
            </div>

            {cart.length === 0 && <p>Your cart is empty.</p>}

            {cart.map(item => {
              const price = item.price_range.minimum_price.regular_price

              return (
                <div className="cart-item" key={item.sku}>
                  <img src={item.small_image?.url} alt={item.name} />
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <span>{price.currency} {price.value}</span>
                    <div className="quantity">
                      <button onClick={() => changeQuantity(item.sku, -1)}>−</button>
                      {item.quantity}
                      <button onClick={() => changeQuantity(item.sku, 1)}>+</button>
                    </div>
                  </div>
                </div>
              )
            })}

            {cart.length > 0 && (
              <div className="cart-total">
                <strong>Total: {cart[0].price_range.minimum_price.regular_price.currency} {cartTotal.toFixed(2)}</strong>
                <p>Demo cart — Magento checkout is not connected yet.</p>
                <button className="checkout-button" disabled>
                  Checkout coming soon
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

    </div>
  )
}

export default App

