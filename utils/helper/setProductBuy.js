export function saveObject(value) {
    try {
        if (typeof window === "undefined") return;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];

        const existingProduct = existingData.find(item => item.id === value.id);

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            value.quantity = 1;
            existingData.push(value);
        }

        localStorage.setItem('buyProduct', JSON.stringify(existingData));
    } catch (error) {
        console.error('Error saving product to localStorage:', error);
        throw error;
    }
}

export function getquantityById(id) {
    try {
        if (typeof window === "undefined") return 0;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];

        const existingProduct = existingData.find(item => item.id == id);

        return existingProduct ? existingProduct?.quantity : 0;
    } catch (error) {
        console.error('Error getting quantity by ID:', error);
        return 0;
    }
}

export function increasequantityById(id) {
    try {
        if (typeof window === "undefined") return;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];

        const existingProduct = existingData.find(item => item.id == id);

        if (existingProduct) {
            existingProduct.quantity += 1;
            localStorage.setItem('buyProduct', JSON.stringify(existingData));
        }
    } catch (error) {
        console.error('Error increasing quantity:', error);
        throw error;
    }
}

export function MinesquantityById(id) {
    try {
        if (typeof window === "undefined") return;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];

        const existingProduct = existingData.find(item => item.id == id);

        if (existingProduct) {
            if (existingProduct.quantity > 1) {
                existingProduct.quantity -= 1;
            } else {
                existingData = existingData.filter(item => item.id != id);
            }
            localStorage.setItem('buyProduct', JSON.stringify(existingData));
        }
    } catch (error) {
        console.error('Error decreasing quantity:', error);
        throw error;
    }
}

export function getTotalquantity() {
    try {
        if (typeof window === "undefined") return 0;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];
        return existingData.reduce((total, item) => total + (item.quantity || 0), 0);
    } catch (error) {
        console.error('Error getting total quantity:', error);
        return 0;
    }
}

export function getAllProducts() {
    try {
        if (typeof window === "undefined") return [];
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];
        return existingData;
    } catch (error) {
        console.error('Error getting all products:', error);
        return [];
    }
}

export function deleteProductById(id) {
    try {
        if (typeof window === "undefined") return;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];
        existingData = existingData.filter(item => item.id !== id);
        localStorage.setItem('buyProduct', JSON.stringify(existingData));
    } catch (error) {
        console.error('Error deleting product by ID:', error);
        throw error;
    }
}

export function getTotalPrice() {
    try {
        if (typeof window === "undefined") return 0;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];
        return existingData.reduce((total, item) => {
            const price = item.price || 0;
            const quantity = item.quantity || 0;
            return total + (price * quantity);
        }, 0);
    } catch (error) {
        console.error('Error getting total price:', error);
        return 0;
    }
}

export function prevTotalPrice() {
    try {
        if (typeof window === "undefined") return 0;
        
        let existingData = JSON.parse(localStorage.getItem('buyProduct')) || [];
        return existingData.reduce((total, item) => {
            const quantity = item.quantity || 1;
            const mainPrice = item.main_price || 0;
            return total + (quantity * mainPrice);
        }, 0);
    } catch (error) {
        console.error('Error getting previous total price:', error);
        return 0;
    }
}
