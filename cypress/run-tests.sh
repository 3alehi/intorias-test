#!/bin/bash

# Cypress Test Runner Script
# This script helps you run Cypress tests with proper setup

echo "🚀 Starting Cypress E-commerce Tests"
echo "=================================="

# Check if the development server is running
echo "📡 Checking if development server is running..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Development server is running on http://localhost:3000"
else
    echo "❌ Development server is not running!"
    echo "Please start the development server first:"
    echo "npm run dev"
    exit 1
fi

echo ""
echo "🧪 Running Cypress tests..."
echo ""

# Run the tests
if [ "$1" = "open" ]; then
    echo "Opening Cypress Test Runner..."
    npx cypress open
elif [ "$1" = "headless" ]; then
    echo "Running tests in headless mode..."
    npx cypress run
else
    echo "Usage:"
    echo "  ./run-tests.sh open     - Open Cypress Test Runner (interactive)"
    echo "  ./run-tests.sh headless - Run tests in headless mode"
    echo ""
    echo "Defaulting to headless mode..."
    npx cypress run
fi

echo ""
echo "✅ Tests completed!"
