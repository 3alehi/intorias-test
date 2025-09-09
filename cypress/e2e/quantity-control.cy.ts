describe('QuantityControl Component', () => {
  beforeEach(() => {
    // Intercept API calls
    cy.intercept('POST', '**/api/cart/add**', { success: true }).as('addToCart')
    cy.intercept('POST', '**/api/cart/remove**', { success: true }).as('removeFromCart')
    cy.intercept('GET', '**/api/cart**', { fixture: 'cart.json' }).as('getCart')
    
    // Mock product API calls
    cy.intercept('GET', '**/api/v2/books/**', { fixture: 'product.json' }).as('getProduct')
    cy.intercept('GET', '**/api/v2/product/**/comments**', { fixture: 'product-comments.json' }).as('getProductComments')
    cy.intercept('GET', '**/api/v2/collections**', { fixture: 'collections.json' }).as('getCollections')
  })

  it('should display add to cart button when product is not in cart', () => {
    // Visit a product page
    cy.visit('/product/1')
    
    // Wait for the product API call to complete
    cy.wait('@getProduct')
    
    // Should show "انتقال به سبد خرید" button
    cy.get('button').contains('انتقال به سبد خرید').should('be.visible')
    
    // Button should have correct styling
    cy.get('button').contains('انتقال به سبد خرید')
      .should('have.class', 'bg-white')
      .should('have.class', 'border-customRed')
      .should('have.class', 'text-customRed')
  })

  it('should add product to cart when add button is clicked', () => {
    cy.visit('/product/1')
    
    // Wait for the product API call to complete
    cy.wait('@getProduct')
    
    // Click add to cart button
    cy.get('button').contains('انتقال به سبد خرید').click()
    
    // Wait for API call
    cy.wait('@addToCart')
    
    // Button should change to quantity controls
    cy.get('.bg-white.rounded-full').should('be.visible')
    
    // Should show quantity 1
    cy.get('.bg-white.rounded-full').should('contain', '1')
    
    // Should show + and - buttons
    cy.get('.bg-white.rounded-full button').should('have.length', 2)
  })

  it('should increase quantity when + button is clicked', () => {
    // First add product to cart
    cy.visit('/product/1')
    cy.wait('@getProduct')
    cy.get('button').contains('انتقال به سبد خرید').click()
    cy.wait('@addToCart')
    
    // Click + button to increase quantity
    cy.get('.bg-white.rounded-full button').first().click()
    
    // Wait for API call
    cy.wait('@addToCart')
    
    // Quantity should increase to 2
    cy.get('.bg-white.rounded-full').should('contain', '2')
  })

  it('should decrease quantity when - button is clicked', () => {
    // First add product to cart and increase quantity
    cy.visit('/product/1')
    cy.wait('@getProduct')
    cy.get('button').contains('انتقال به سبد خرید').click()
    cy.wait('@addToCart')
    
    // Increase quantity first
    cy.get('.bg-white.rounded-full button').first().click()
    cy.wait('@addToCart')
    
    // Now decrease quantity
    cy.get('.bg-white.rounded-full button').last().click()
    cy.wait('@removeFromCart')
    
    // Quantity should decrease to 1
    cy.get('.bg-white.rounded-full').should('contain', '1')
  })

  it('should remove product from cart when quantity reaches 0', () => {
    // First add product to cart
    cy.visit('/product/1')
    cy.wait('@getProduct')
    cy.get('button').contains('انتقال به سبد خرید').click()
    cy.wait('@addToCart')
    
    // Decrease quantity to 0
    cy.get('.bg-white.rounded-full button').last().click()
    cy.wait('@removeFromCart')
    
    // Should show delete icon instead of minus
    cy.get('.text-customRed').should('be.visible')
    
    // Click delete to remove completely
    cy.get('.text-customRed').click()
    cy.wait('@removeFromCart')
    
    // Should show add to cart button again
    cy.get('button').contains('انتقال به سبد خرید').should('be.visible')
  })

  it('should disable + button when stock limit is reached', () => {
    // Mock cart with max quantity reached
    cy.intercept('GET', '**/api/cart**', {
      success: true,
      data: {
        items: [{
          id: 1,
          quantity: 10,
          max_number: 10,
          in_stock_count: 15
        }]
      }
    }).as('getCartMaxQuantity')
    
    cy.visit('/product/1')
    cy.wait('@getProduct')
    cy.wait('@getCartMaxQuantity')
    
    // + button should be disabled
    cy.get('.bg-white.rounded-full button').first()
      .should('be.disabled')
      .should('have.class', 'disabled:cursor-not-allowed')
  })

  it('should show loading state during API calls', () => {
    // Intercept with delay to test loading state
    cy.intercept('POST', '**/api/cart/add**', (req) => {
      req.reply({
        delay: 1000,
        body: { success: true }
      })
    }).as('addToCartDelayed')
    
    cy.visit('/product/1')
    cy.wait('@getProduct')
    
    // Click add to cart
    cy.get('button').contains('انتقال به سبد خرید').click()
    
    // Should show loading text
    cy.get('button').contains('در حال افزودن...').should('be.visible')
    
    // Wait for API call to complete
    cy.wait('@addToCartDelayed')
    
    // Should show quantity controls after loading
    cy.get('.bg-white.rounded-full').should('be.visible')
  })

  it('should handle API errors gracefully', () => {
    // Intercept with error response
    cy.intercept('POST', '**/api/cart/add**', {
      statusCode: 500,
      body: { success: false, message: 'Server error' }
    }).as('addToCartError')
    
    cy.visit('/product/1')
    cy.wait('@getProduct')
    
    // Click add to cart
    cy.get('button').contains('انتقال به سبد خرید').click()
    
    // Wait for error response
    cy.wait('@addToCartError')
    
    // Should still show add to cart button (no change on error)
    cy.get('button').contains('انتقال به سبد خرید').should('be.visible')
  })

  it('should be responsive on mobile devices', () => {
    // Set mobile viewport
    cy.viewport(375, 667)
    
    cy.visit('/product/1')
    cy.wait('@getProduct')
    
    // Button should be full width on mobile
    cy.get('button').contains('انتقال به سبد خرید')
      .should('have.class', 'max-md:w-full')
    
    // Add to cart
    cy.get('button').contains('انتقال به سبد خرید').click()
    cy.wait('@addToCart')
    
    // Quantity controls should be full width on mobile
    cy.get('.bg-white.rounded-full')
      .should('have.class', 'max-md:w-full')
  })
})


