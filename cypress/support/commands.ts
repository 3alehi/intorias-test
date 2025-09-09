// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to login a user
       * @example cy.login('user@example.com', 'password')
       */
      login(email: string, password: string): Chainable<void>
      
      /**
       * Custom command to add a product to cart
       * @example cy.addProductToCart(productId)
       */
      addProductToCart(productId: number): Chainable<void>
      
      /**
       * Custom command to navigate to cart
       * @example cy.goToCart()
       */
      goToCart(): Chainable<void>
      
      /**
       * Custom command to proceed to shipping
       * @example cy.proceedToShipping()
       */
      proceedToShipping(): Chainable<void>
      
      /**
       * Custom command to proceed to payment
       * @example cy.proceedToPayment()
       */
      proceedToPayment(): Chainable<void>
      
      /**
       * Custom command to wait for API responses
       * @example cy.waitForApi('cart')
       */
      waitForApi(alias: string): Chainable<void>
    }
  }
}

// Custom command to login
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.visit('/login')
  cy.get('input[type="email"], input[name="email"]').type(email)
  cy.get('input[type="password"], input[name="password"]').type(password)
  cy.get('button[type="submit"]').click()
  cy.url().should('not.include', '/login')
})

// Custom command to add product to cart
Cypress.Commands.add('addProductToCart', (productId: number) => {
  // Navigate to product page
  cy.visit(`/product/${productId}`)
  
  // Wait for the page to load
  cy.get('[data-testid="quantity-control"], .bg-white.rounded-full').should('be.visible')
  
  // Click add to cart button
  cy.get('button').contains('انتقال به سبد خرید').click()
  
  // Wait for the product to be added
  cy.get('[data-testid="quantity-control"], .bg-white.rounded-full').should('contain', '1')
})

// Custom command to navigate to cart
Cypress.Commands.add('goToCart', () => {
  cy.visit('/cart')
  cy.url().should('include', '/cart')
  cy.get('h1, .text-customGray').should('contain', 'سبد خرید')
})

// Custom command to proceed to shipping
Cypress.Commands.add('proceedToShipping', () => {
  // Click continue button in cart
  cy.get('a[href="/shipping"], button').contains('ادامه').click()
  cy.url().should('include', '/shipping')
})

// Custom command to proceed to payment
Cypress.Commands.add('proceedToPayment', () => {
  // Click continue button in shipping
  cy.get('button').contains('ادامه').click()
  cy.url().should('include', '/payment')
})

// Custom command to wait for API responses
Cypress.Commands.add('waitForApi', (alias: string) => {
  cy.wait(`@${alias}`)
})

export {}


