# Cypress E-commerce Tests

This directory contains comprehensive Cypress tests for the Mehra React e-commerce application, covering the complete flow from adding products to cart through payment gateway redirection.

## Test Structure

### 1. E-commerce Complete Flow (`ecommerce-flow.cy.ts`)
Tests the complete user journey:
- Adding product to cart
- Navigating to cart
- Proceeding to shipping
- Handling address selection
- Proceeding to payment
- Redirecting to payment gateway

### 2. Quantity Control Component (`quantity-control.cy.ts`)
Focused tests for the QuantityControl component:
- Add to cart functionality
- Quantity increase/decrease
- Stock validation
- Loading states
- Error handling
- Mobile responsiveness

## Prerequisites

1. **Install Cypress**: Already installed as a dev dependency
2. **Start the development server**: Run `npm run dev` to start the app on `localhost:3000`
3. **Ensure the app is running**: Tests expect the app to be accessible at `http://localhost:3000`

## Running Tests

### Open Cypress Test Runner (Interactive Mode)
```bash
npx cypress open
```

### Run Tests in Headless Mode
```bash
npx cypress run
```

### Run Specific Test File
```bash
npx cypress run --spec "cypress/e2e/ecommerce-flow.cy.ts"
npx cypress run --spec "cypress/e2e/quantity-control.cy.ts"
```

### Run Tests with Specific Browser
```bash
npx cypress run --browser chrome
npx cypress run --browser firefox
npx cypress run --browser edge
```

## Test Configuration

The tests are configured in `cypress.config.ts` with:
- Base URL: `http://localhost:3000`
- Viewport: 1280x720
- Timeouts: 10 seconds for commands and requests
- Screenshots on failure enabled
- Video recording disabled

## API Mocking

Tests use API interception to avoid real network requests:
- Cart API responses are mocked with fixture data
- Shipping API responses are mocked
- Add/remove cart operations are intercepted
- Checkout creation is mocked

## Fixtures

- `cart.json`: Mock cart data with sample product
- `shipping.json`: Mock shipping options

## Custom Commands

The tests use custom Cypress commands defined in `cypress/support/commands.ts`:
- `cy.login(email, password)`: User authentication
- `cy.addProductToCart(productId)`: Add product to cart
- `cy.goToCart()`: Navigate to cart page
- `cy.proceedToShipping()`: Proceed to shipping page
- `cy.proceedToPayment()`: Proceed to payment page
- `cy.waitForApi(alias)`: Wait for API responses

## Test Scenarios Covered

### Happy Path
- Complete e-commerce flow
- Product addition to cart
- Cart navigation
- Shipping address selection
- Payment processing
- Gateway redirection

### Edge Cases
- Empty cart validation
- Authentication requirements
- Stock validation
- Discount code application
- API error handling

### Component Testing
- QuantityControl component behavior
- Loading states
- Error states
- Mobile responsiveness

## Troubleshooting

### Common Issues

1. **App not running**: Ensure `npm run dev` is running on port 3000
2. **API timeouts**: Check if the app is responding correctly
3. **Element not found**: Verify the app structure matches test selectors
4. **Authentication issues**: Ensure test user credentials are valid
5. **Product page not loading**: The tests now mock all API calls to prevent 404 errors
6. **Page load timeout**: Increased timeouts in cypress.config.ts to handle slow loading

### Recent Fixes Applied

- **API Mocking**: Added comprehensive API mocking for all product-related endpoints
- **Timeout Issues**: Increased page load timeout to 60 seconds
- **Product Data**: Created mock fixtures for product, comments, and collections APIs
- **Error Handling**: Improved error handling for failed API calls
- **Test Stability**: Added proper wait conditions for API calls

### Windows Users

Use the PowerShell script for easier test execution:
```powershell
.\cypress\run-tests.ps1 open     # Interactive mode
.\cypress\run-tests.ps1 headless # Headless mode
```

### Debug Mode

Run tests with debug information:
```bash
DEBUG=cypress:* npx cypress run
```

### View Test Videos

After running tests, videos are saved in `cypress/videos/` (if enabled)

## Contributing

When adding new tests:
1. Follow the existing test structure
2. Use descriptive test names
3. Mock external dependencies
4. Test both success and failure scenarios
5. Update this README if adding new test categories

## Notes

- Tests are designed to work with the Persian/Farsi UI text
- Selectors use both data-testid and CSS classes for flexibility
- API responses are mocked to ensure consistent test behavior
- Tests handle both authenticated and unauthenticated user flows


