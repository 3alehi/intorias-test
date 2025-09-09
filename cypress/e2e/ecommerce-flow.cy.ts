describe("E-commerce Complete Flow", () => {
  beforeEach(() => {
    // Clear localStorage and cookies before each test
    cy.clearLocalStorage();
    cy.clearCookies();

    // Intercept API calls to avoid real network requests during testing
    cy.intercept("GET", "**/api/cart**", { fixture: "cart.json" }).as(
      "getCart"
    );
    cy.intercept("GET", "**/api/shipping**", { fixture: "shipping.json" }).as(
      "getShipping"
    );
    cy.intercept("POST", "**/api/cart/add**", {
      success: true,
      data: {
        total_items: 1,
        items: [{ id: 17, quantity: 1 }],
      },
    }).as("addToCart");
    cy.intercept("POST", "**/api/checkout**", {
      success: true,
      data: { action: "https://payment-gateway.example.com/checkout" },
    }).as("createCheckout");

    // Mock product API calls
    cy.intercept("GET", "**/api/v2/books/**").as("getProduct");
    cy.intercept("GET", "**/api/v2/product/**/comments**", {
      fixture: "product-comments.json",
    }).as("getProductComments");
    cy.intercept("GET", "**/api/v2/collections**", {
      fixture: "collections.json",
    }).as("getCollections");

    // Visit the homepage before each test
    cy.visit("/", { timeout: 30000 });
  });

  describe("Guest User Flow", () => {
    it("should complete the full e-commerce flow for guest users (localStorage only)", () => {
      // Ensure no authentication token exists
      cy.window().then((win) => {
        win.document.cookie =
          "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      });

      // Step 1: Add a product to cart (guest user - localStorage only)
      cy.log("Step 1: Adding product to cart as guest user");

      // Navigate to a product page
      cy.visit("/product/17");

      // Wait for the product API call to complete
      cy.wait("@getProduct");

      // Wait for the page to load
      cy.get("body").should("be.visible");

      // Look for the add to cart button
      cy.get("#add-to-cart-button").should("be.visible");

      // Click the add to cart button
      cy.get("#add-to-cart-button").click();

      // For guest users, NO API call should be made - only localStorage
      // Verify localStorage was updated instead
      cy.window().then((win) => {
        const cartData = win.localStorage.getItem("buyProduct");
        expect(cartData).to.not.be.null;
        if (cartData) {
          const parsedCart = JSON.parse(cartData);
          expect(parsedCart).to.be.an("array");
          expect(parsedCart.length).to.be.greaterThan(0);
          expect(parsedCart[0].id).to.equal(17);
          expect(parsedCart[0].quantity).to.equal(1);
        }
      });

      // Verify the product was added (button should change to quantity controls)
      cy.get("#quantity-control").should("be.visible");
      cy.get("#quantity-display").should("contain", "1");

      // Step 2: Navigate to cart
      cy.log("Step 2: Navigating to cart");

      cy.get("#view-cart-button").click();

      // Verify cart page loaded correctly
      cy.get("#cart-title").should("contain", "سبد خرید");

      // Verify the product is in the cart (from localStorage)
      cy.get("#cart-item-count").should("contain", "1 محصول");

      // Step 3: Proceed to shipping (guest users should be redirected to login)
      cy.log("Step 3: Attempting to proceed to shipping");

      // Click the continue button
      cy.get("#continue-to-shipping").click();

      // Verify login page is shown
      cy.url().should("include", "/login");

      // cy.window().then((win) => {
      //   win.document.cookie =
      //     "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      // });

      // // Mock login API call - using the actual endpoint from the error
      // cy.intercept("POST", "**/api/v2/password**", {
      //   success: true,
      //   data: {
      //     token: "test-auth-token",
      //     user: {
      //       id: 1,
      //       phone: "09194515980",
      //       name: "Test User"
      //     }
      //   }
      // }).as("loginRequest");

      // Use real auth flow (no intercepts for OTP/password)

      cy.url().should("include", "/login");

      // Wait for login page to load
      cy.get("body").should("be.visible");

      // Find and fill phone number input
      cy.get(
        'input[type="tel"], input[placeholder*="موبایل"], input[name*="phone"]'
      )
        .first()
        .should("be.visible")
        .type("09194515980");

      cy.get('button:contains("ورود")').first().should("be.visible").click();

      // Wait until temporary_token is set by the app (OTP success)
      cy.window().should((win) => {
        const tempToken = win.localStorage.getItem("temporary_token");
        expect(tempToken).to.be.a("string").and.have.length.greaterThan(0);
      });

      // Find and fill password input
      cy.get(
        'input[type="password"], input[placeholder*="رمز"], input[name*="password"]'
      )
        .first()
        .should("be.visible")
        .type("000321");

      // Click the second login button reliably
      cy.contains("button", "ورود")
        .filter(":visible")
        .should("be.enabled")
        .scrollIntoView()
        .click({ force: true });

      // Wait until we navigate away from /login (auth success)
      cy.location("pathname", { timeout: 20000 }).should((path) => {
        expect(path).to.not.include("/login");
      });

      // Verify successful login by checking if token is set
      cy.window().then((win) => {
        const cookies = win.document.cookie;
        expect(cookies).to.include("token=");
      });

      // After login, user is redirected to homepage, now navigate to shipping
      cy.url().should("include", "/");
      cy.url().should("not.include", "/login");

      // Navigate to shipping page to verify access
      cy.visit("/shipping");
      cy.url().should("include", "/shipping");
      cy.url().should("not.include", "/login");

      cy.log("Guest user successfully logged in and can access shipping page");

      // cy.wait("@getShipping");

      // Find and fill password input
      cy.get("#box-address").should("be.visible");

      cy.get("#continue-to-payment").click();

      cy.url().should("include", "/payment");

      cy.get("#payment-button").click();

      cy.url().should("include", "/checkout");

      // After checkout, app redirects to external payment gateway
      cy.location("origin", { timeout: 30000 }).should((origin) => {
        expect(origin).to.satisfy(
          (o: string) =>
            o.includes("localhost") || o.includes("payment.zarinpal.com")
        );
      });

      // If on external gateway, use cy.origin to interact there
      cy.location("origin").then((origin) => {
        if ((origin as string).includes("payment.zarinpal.com")) {
          cy.origin("https://payment.zarinpal.com", () => {
            cy.get(".button.button--outline-decretive")
              .should("be.visible")
              .first()
              .click();
          });
        } else {
          // Fallback for local mocked gateway
          cy.get(".button.button--outline-decretive")
            .should("be.visible")
            .first()
            .click();
        }
      });

      cy.url().should("include", "/checkout/callback");

      cy.log("Payment gateway redirected to checkout/callback");
    });
  });

  // describe("Authentication Requirements", () => {
  //   it("should redirect guest users to login when accessing shipping", () => {
  //     // Ensure no authentication token exists
  //     cy.window().then((win) => {
  //       win.document.cookie =
  //         "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  //     });

  //     // Test that unauthenticated users are redirected to login
  //     cy.visit("/shipping");

  //     // Should be redirected to login if not authenticated
  //     cy.url().should("include", "/login");
  //   });

  //   it("should allow logged-in users to access shipping", () => {
  //     // Set authentication token for logged-in user
  //     cy.window().then((win) => {
  //       win.document.cookie = "token=test-auth-token; path=/";
  //     });

  //     // Test that authenticated users can access shipping
  //     cy.visit("/shipping");

  //     // Should NOT be redirected to login
  //     cy.url().should("include", "/shipping");
  //     cy.url().should("not.include", "/login");
  //   });
  // });

  // describe("Guest User Login Flow", () => {
  //   it("should log in guest user and redirect to shipping page", () => {
  //     // Ensure no authentication token exists initially
  //     cy.window().then((win) => {
  //       win.document.cookie =
  //         "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  //     });

  //     // Mock login API call - using the actual endpoint from the error
  //     cy.intercept("POST", "**/api/v2/password**", {
  //       success: true,
  //       data: {
  //         token: "test-auth-token",
  //         user: {
  //           id: 1,
  //           phone: "09194515980",
  //           name: "Test User"
  //         }
  //       }
  //     }).as("loginRequest");

  //     // Navigate to login page
  //     cy.visit("/login");
  //     cy.url().should("include", "/login");

  //     // Wait for login page to load
  //     cy.get("body").should("be.visible");

  //     // Find and fill phone number input
  //     cy.get('input[type="tel"], input[placeholder*="موبایل"], input[name*="phone"]')
  //       .first()
  //       .should("be.visible")
  //       .type("09194515980");

  //     cy.get('button:contains("ورود")')
  //       .first()
  //       .should("be.visible")
  //       .click();

  //     // Find and fill password input
  //     cy.get('input[type="password"], input[placeholder*="رمز"], input[name*="password"]')
  //       .first()
  //       .should("be.visible")
  //       .type("000321");

  //     // Find and click login button
  //     cy.get('button:contains("ورود")')
  //       .first()
  //       .should("be.visible")
  //       .click();

  //     // Wait for login API call to complete
  //     cy.wait("@loginRequest");

  //     // Verify successful login by checking if token is set
  //     cy.window().then((win) => {
  //       const cookies = win.document.cookie;
  //       expect(cookies).to.include("token=");
  //     });

  //     cy.log("Guest user successfully logged in and can access shipping page");
  //   });
  // });

  // describe("Logged-in User Flow", () => {
  //   beforeEach(() => {
  //     // Set authentication token for logged-in user tests
  //     cy.window().then((win) => {
  //       win.document.cookie = "token=test-auth-token; path=/";
  //     });
  //   });

  //   it("should complete the full e-commerce flow for logged-in users (API calls)", () => {
  //     // Step 1: Add a product to cart (logged-in user - API call)
  //     cy.log("Step 1: Adding product to cart as logged-in user");

  //     // Navigate to a product page
  //     cy.visit("/product/17");

  //     // Wait for the product API call to complete
  //     cy.wait("@getProduct");

  //     // Wait for the page to load
  //     cy.get("body").should("be.visible");

  //     // Look for the add to cart button
  //     cy.get("#add-to-cart-button").should("be.visible");

  //     // Click the add to cart button
  //     cy.get("#add-to-cart-button").click();

  //     // For logged-in users, API call should be made
  //     cy.wait("@addToCart");

  //     // Verify the product was added (button should change to quantity controls)
  //     cy.get("#quantity-control").should("be.visible");
  //     cy.get("#quantity-display").should("contain", "1");

  //     // Step 2: Navigate to cart
  //     cy.log("Step 2: Navigating to cart");

  //     cy.visit("/cart");
  //     cy.url().should("include", "/cart");

  //     // Wait for cart API call
  //     cy.wait("@getCart");

  //     // Verify cart page loaded correctly
  //     cy.get("#cart-title").should("contain", "سبد خرید");

  //     // Verify the product is in the cart (from API)
  //     cy.get("#cart-item-count").should("contain", "1 محصول");

  //     // Step 3: Proceed to shipping
  //     cy.log("Step 3: Proceeding to shipping");

  //     // Click the continue button
  //     cy.get("#continue-to-shipping").click();
  //     cy.url().should("include", "/shipping");

  //     // Wait for shipping data to load
  //     cy.wait("@getShipping");

  //     // Verify shipping page loaded
  //     cy.get("#shipping-title").should("contain", "نحوه ارسال");

  //     // Step 4: Handle address selection (logged-in users have addresses)
  //     cy.log("Step 4: Handling address selection");

  //     // Check if user needs to select/create address
  //     cy.get("body").then(($body) => {
  //       if ($body.find('button:contains("ثبت آدرس")').length > 0) {
  //         // User needs to create/select address
  //         cy.get('button:contains("ثبت آدرس")').click();

  //         // Wait for address popup
  //         cy.get('[role="dialog"], .popup').should("be.visible");

  //         // For testing purposes, we'll assume an address is selected
  //         cy.get('button:contains("انتخاب"), button:contains("تایید")').click();
  //       }
  //     });

  //     // Step 5: Proceed to payment
  //     cy.log("Step 5: Proceeding to payment");

  //     // Click continue button in shipping
  //     cy.get("#continue-to-payment").click();
  //     cy.url().should("include", "/payment");

  //     // Verify payment page loaded
  //     cy.get("h1, .text-charcoal").should("contain", "پرداخت");

  //     // Step 6: Verify order summary and proceed to payment gateway
  //     cy.log("Step 6: Verifying order summary and proceeding to payment");

  //     // Verify order summary is displayed
  //     cy.get(".bg-lightBlueGray").should("contain", "خلاصه سفارش");
  //     cy.get(".bg-lightBlueGray").should("contain", "1 محصول");

  //     // Verify payment method is selected
  //     cy.get(".bg-lightBlueGray").should(
  //       "contain",
  //       "پرداخت اینترنتی از طریق شبکه بانکی"
  //     );

  //     // Click the payment button
  //     cy.get("button").contains("پرداخت").click();

  //     // Wait for checkout session creation
  //     cy.wait("@createCheckout");

  //     // Verify redirection to payment gateway
  //     cy.url().should("include", "payment-gateway");

  //     // Alternative verification: check if we're redirected to external payment URL
  //     cy.url().should("not.include", "/payment");
  //     cy.url().should("not.include", "localhost:3000");
  //   });
  // });

  // describe("Cart Validation Tests", () => {
  //   it("should handle empty cart for guest users", () => {
  //     // Ensure no authentication token exists
  //     cy.window().then((win) => {
  //       win.document.cookie =
  //         "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  //     });

  //     // Clear localStorage to ensure empty cart
  //     cy.clearLocalStorage();

  //     // Test cart validation when empty
  //     cy.visit("/cart");

  //     // If cart is empty, should show empty cart message
  //     cy.get("body").then(($body) => {
  //       if ($body.find('text:contains("سبد خرید شما خالی است")').length > 0) {
  //         cy.get('text:contains("سبد خرید شما خالی است")').should("be.visible");
  //         cy.get('a[href="/"]').should("contain", "بازگشت به فروشگاه");
  //       }
  //     });
  //   });

  //   it("should handle empty cart for logged-in users", () => {
  //     // Set authentication token for logged-in user
  //     cy.window().then((win) => {
  //       win.document.cookie = "token=test-auth-token; path=/";
  //     });

  //     // Mock empty cart response
  //     cy.intercept("GET", "**/api/cart**", {
  //       data: {
  //         items: [],
  //         total_items: 0,
  //       },
  //     }).as("getEmptyCart");

  //     // Test cart validation when empty
  //     cy.visit("/cart");
  //     cy.wait("@getEmptyCart");

  //     // If cart is empty, should show empty cart message
  //     cy.get("body").then(($body) => {
  //       if ($body.find('text:contains("سبد خرید شما خالی است")').length > 0) {
  //         cy.get('text:contains("سبد خرید شما خالی است")').should("be.visible");
  //         cy.get('a[href="/"]').should("contain", "بازگشت به فروشگاه");
  //       }
  //     });
  //   });
  // });

  // describe("Stock Validation", () => {
  //   it("should handle stock validation for guest users", () => {
  //     // Ensure no authentication token exists
  //     cy.window().then((win) => {
  //       win.document.cookie =
  //         "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  //     });

  //     // Test stock validation
  //     cy.visit("/product/1");

  //     // Wait for the product API call to complete
  //     cy.wait("@getProduct");

  //     // Wait for the page to load
  //     cy.get("body").should("be.visible");

  //     // Try to add item to cart (localStorage only for guests)
  //     cy.get("#add-to-cart-button").click();

  //     // For guest users, no API call should be made
  //     // Verify localStorage was updated
  //     cy.window().then((win) => {
  //       const cartData = win.localStorage.getItem("buyProduct");
  //       expect(cartData).to.not.be.null;
  //       if (cartData) {
  //         const parsedCart = JSON.parse(cartData);
  //         expect(parsedCart).to.be.an("array");
  //       }
  //     });

  //     // If stock is limited, verify quantity controls are disabled
  //     cy.get("#quantity-control").then(($control) => {
  //       if ($control.find("button:disabled").length > 0) {
  //         cy.get("button:disabled").should("be.visible");
  //       }
  //     });
  //   });

  //   it("should handle stock validation for logged-in users", () => {
  //     // Set authentication token for logged-in user
  //     cy.window().then((win) => {
  //       win.document.cookie = "token=test-auth-token; path=/";
  //     });

  //     // Test stock validation
  //     cy.visit("/product/1");

  //     // Wait for the product API call to complete
  //     cy.wait("@getProduct");

  //     // Wait for the page to load
  //     cy.get("body").should("be.visible");

  //     // Try to add item to cart (API call for logged-in users)
  //     cy.get("#add-to-cart-button").click();

  //     // Wait for the API call to complete
  //     cy.wait("@addToCart");

  //     // If stock is limited, verify quantity controls are disabled
  //     cy.get("#quantity-control").then(($control) => {
  //       if ($control.find("button:disabled").length > 0) {
  //         cy.get("button:disabled").should("be.visible");
  //       }
  //     });
  //   });
  // });

  // describe("Discount Code Application", () => {
  //   it("should handle discount code for logged-in users only", () => {
  //     // Set authentication token for logged-in user
  //     cy.window().then((win) => {
  //       win.document.cookie = "token=test-auth-token; path=/";
  //     });

  //     // Test discount code functionality (only available for logged-in users)
  //     cy.visit("/payment");

  //     // Click to add discount code
  //     cy.get('button:contains("افزودن کد")').click();

  //     // Enter discount code
  //     cy.get('input[placeholder*="کد تخفیف"]').type("TESTDISCOUNT");

  //     // Submit discount code
  //     cy.get('button:contains("ثبت")').click();

  //     // Verify discount is applied or error message shown
  //     cy.get("body").then(($body) => {
  //       if (
  //         $body.find('text:contains("تخفیف با موفقیت اعمال شد")').length > 0
  //       ) {
  //         cy.get('text:contains("تخفیف با موفقیت اعمال شد")').should(
  //           "be.visible"
  //         );
  //       } else if (
  //         $body.find('text:contains("خطا در اعمال کد تخفیف")').length > 0
  //       ) {
  //         cy.get('text:contains("خطا در اعمال کد تخفیف")').should("be.visible");
  //       }
  //     });
  //   });
  // });
});
