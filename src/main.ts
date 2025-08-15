let id: number = 0;

class Customer {
    id: number;
    name: string;
    email: string;
    shippingAddress: string;

    constructor(name: string, email: string, shippingAddress: string) {
        this.id = auto_incrementId();
        this.name = name;
        this.email = email;
        this.shippingAddress = shippingAddress;
    }

    getDetails(): void {
        console.log(`ID khách hàng: ${this.id}, Tên Khách Hàng: ${this.name}, Email: ${this.email}, Địa chỉ giao hàng: ${this.shippingAddress}`);
    }
}

function auto_incrementId() {
    return id++;
}

abstract class Product {
    id: number;
    name: string;
    price: number;
    stock: number;

    constructor(name: string, price: number, stock: number) {
        this.id = auto_incrementId();
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    sell(quantity: number): void {
        this.stock -= quantity;
        console.log(`Số lượng còn lại trong kho của ${this.name} là: ${this.stock}`);
    }

    restock(quantity: number): void {
        this.stock += quantity;
        console.log(`Số lượng trong kho của ${this.name} là: ${this.stock}`);
    }

    abstract getProductInfo(): string;
    abstract getShippingCost(distance: number): number;
    abstract getCategory(): string;
}

class ElectronicsProduct extends Product {
    warrantyPeriod: number;

    constructor(name: string, price: number, stock: number, warrantyPeriod: number) {
        super(name, price, stock);
        this.warrantyPeriod = warrantyPeriod;
    }

    getProductInfo(): string {
        return `Tên sản phẩm: ${this.name}, Giá tiền: ${this.price}, Số lượng: ${this.stock}, Thời gian bảo hành: ${this.warrantyPeriod}`;
    }

    getShippingCost(distance: number): number {
        return 50000;
    }

    getCategory(): string {
        return "Electronics";
    }
}

class ClothingProduct extends Product {
    size: string;
    color: string;

    constructor(name: string, price: number, stock: number, size: string, color: string) {
        super(name, price, stock);
        this.size = size;
        this.color = color;
    }

    getProductInfo(): string {
        return `Tên sản phẩm: ${this.name}, Giá tiền: ${this.price}, Số lượng: ${this.stock}, Kích cỡ: ${this.size}, Màu sắc: ${this.color}`;
    }

    getShippingCost(distance: number): number {
        return 25000;
    }

    getCategory(): string {
        return "Clothing";
    }
}

class Order {
    orderId: number;
    customer: Customer;
    products: { product: Product, quantity: number }[];
    totalAmount: number;

    constructor(customer: Customer, products: { product: Product, quantity: number }[]) {
        this.orderId = auto_incrementId();
        this.customer = customer;
        this.products = products;
        this.totalAmount = this.getTotal();
    }

    getTotal(): number {
        let total = this.products.reduce((sum, item) => sum += item.product.price * item.quantity, 0);
        return total;
    }

    getDetails(): void {
        console.log(`Mã đơn hàng: ${this.orderId}, Thông tin khách hàng: `);
        this.customer.getDetails();
        console.log(`Danh sách các sản phẩm: `, this.products);
        console.log(`Tổng giá trị: ${this.totalAmount}`);
    }
}

class Store {
    products: Product[] = [];
    customers: Customer[] = [];
    orders: Order[] = [];

    addProduct(product: Product): void {
        this.products.push(product);
    }

    addCustomer(name: string, email: string, address: string): void {
        this.customers.push(new Customer(name, email, address));
    }

    createOrder(customerId: number, productQuantities: { productId: number, quantity: number }[]): Order | null {
        const idAdd = this.customers.find(item => item.id === customerId);
        if (!idAdd) {
            console.log("Không tìm thấy khách hàng");
            return null;
        }
        const orderProduct: { product: Product; quantity: number }[] = [];
        for (const pro of productQuantities) {
            const product = this.products.find(item => item.id === pro.productId);
            if (!product || product.stock < pro.quantity) {
                console.log(`Không đủ sản phẩm ID ${pro.productId}`);
                return null;
            }
            product.sell(pro.quantity);
            orderProduct.push({ product, quantity: pro.quantity });
        }
        const order = new Order(idAdd, orderProduct);
        this.orders.push(order);
        return order;
    }

    cancelOrder(orderId: number): void {
        const index = this.orders.findIndex(item => item.orderId === orderId);
        if (index === -1) {
            console.log("Không tìm thấy đơn hàng");
            return;
        }
        this.orders[index].products.forEach(item => {
            item.product.restock(item.quantity);
        });
        this.orders.splice(index, 1);
        console.log("Đã hủy đơn hàng");
    }

    listAvailableProducts(): void {
        this.products.filter(item => item.stock > 0).forEach(item => console.log(item.getProductInfo()));
    }

    listCustomerOrders(customerId: number): void {
        this.orders.filter(item => item.customer.id === customerId).forEach(item => item.getDetails());
    }

    calculateTotalRevenue(): number {
        return this.orders.reduce((sum, total) => sum + total.totalAmount, 0);
    }

    countProductsByCategory(): void {
        const categoryCount = this.products.reduce((acc: { [key: string]: number }, product) => {
            const category = product.getCategory();
            if (acc[category]) {
                acc[category]++;
            } else {
                acc[category] = 1;
            }
            return acc;
        }, {});
        console.log("Thống kê sản phẩm theo danh mục: ", categoryCount);
    }

    updateProductStock(productId: number, newStock: number): void {
        const updateId = this.products.findIndex(item => item.id === productId);
        if (updateId === -1) {
            console.log("Không tìm thấy sản phẩm để cập nhật tồn kho");
            return;
        }
        if (newStock < 0) {
            console.log("Tồn kho không được âm");
            return;
        }
        this.products[updateId].stock = newStock;
        console.log(`Đã cập nhật kho ID: ${productId} => ${newStock}`);
    }

    showCustomerById(customerId: number) {
        const customer = this.customers.find(item => item.id === customerId);
        console.log(customer ? customer.getDetails() : "Không tìm thấy khách hàng");
    }

    showProductById(productId: number) {
        const product = this.products.find(item => item.id === productId);
        console.log(product ? product.getProductInfo() : "Không tìm thấy sản phẩm");
    }

    viewProductInfo(productId: number) {
        this.showProductById(productId);
    }

    findCustomerById(id: number): Customer | null {
        return this.customers.find(c => c.id === id) || null;
    }

    findProductById(id: number): Product | null {
        return this.products.find(p => p.id === id) || null;
    }
}

const store = new Store();

while (true) {
    const choiceInput = prompt(`
        ===== MENU =====
        1. Thêm khách hàng mới
        2. Thêm sản phẩm mới
        3. Tạo đơn hàng mới
        4. Hủy đơn hàng
        5. Hiển thị sản phẩm còn hàng
        6. Hiển thị đơn hàng của khách hàng
        7. Tính tổng doanh thu
        8. Thống kê sản phẩm theo danh mục
        9. Cập nhật tồn kho
        10. Tìm kiếm theo ID
        11. Xem chi tiết sản phẩm
        12. Thoát
        ================
        Nhập lựa chọn: `);

    const choice = Number(choiceInput);

    if (isNaN(choice) || choice < 1 || choice > 12) {
        console.log("Lựa chọn không hợp lệ!");
        continue;
    }

    switch (choice) {
        case 1: {
            const name = prompt("Nhập tên khách hàng: ")?.trim() || "";
            const email = prompt("Nhập email: ")?.trim() || "";
            const address = prompt("Nhập địa chỉ giao hàng: ")?.trim() || "";
            if (!name || !email || !address) {
                console.log("Thông tin khách hàng không đầy đủ!");
                break;
            }
            store.addCustomer(name, email, address);
            console.log("Đã thêm khách hàng thành công!");
            break;
        }
        case 2: {
            const typeInput = prompt("Chọn loại sản phẩm: 1. Đồ điện tử | 2. Quần áo\nNhập lựa chọn: ")?.trim();
            const type = Number(typeInput);
            if (isNaN(type) || (type !== 1 && type !== 2)) {
                console.log("Loại sản phẩm không hợp lệ!");
                break;
            }
            const name = prompt("Tên sản phẩm: ")?.trim() || "";
            const priceInput = prompt("Giá sản phẩm: ")?.trim();
            const stockInput = prompt("Số lượng tồn: ")?.trim();
            const price = Number(priceInput);
            const stock = Number(stockInput);
            if (!name || isNaN(price) || price <= 0 || isNaN(stock) || stock < 0) {
                console.log("Thông tin sản phẩm không hợp lệ!");
                break;
            }
            if (type === 1) {
                const warrantyInput = prompt("Thời gian bảo hành (tháng): ")?.trim();
                const warranty = Number(warrantyInput);
                if (isNaN(warranty) || warranty < 0) {
                    console.log("Thời gian bảo hành không hợp lệ!");
                    break;
                }
                store.addProduct(new ElectronicsProduct(name, price, stock, warranty));
            } else if (type === 2) {
                const size = prompt("Kích cỡ: ")?.trim() || "";
                const color = prompt("Màu sắc: ")?.trim() || "";
                if (!size || !color) {
                    console.log("Thông tin kích cỡ hoặc màu sắc không đầy đủ!");
                    break;
                }
                store.addProduct(new ClothingProduct(name, price, stock, size, color));
            }
            console.log("Đã thêm sản phẩm thành công!");
            break;
        }
        case 3: {
            const customerIdInput = prompt("Nhập ID khách hàng: ")?.trim();
            const customerId = Number(customerIdInput);
            if (isNaN(customerId)) {
                console.log("ID khách hàng không hợp lệ!");
                break;
            }
            const numItemsInput = prompt("Số sản phẩm muốn mua: ")?.trim();
            const numItems = Number(numItemsInput);
            if (isNaN(numItems) || numItems <= 0) {
                console.log("Số lượng sản phẩm không hợp lệ!");
                break;
            }
            const productQuantities: { productId: number, quantity: number }[] = [];
            let valid = true;
            for (let i = 0; i < numItems; i++) {
                const pidInput = prompt(`ID sản phẩm ${i + 1}: `)?.trim();
                const qtyInput = prompt(`Số lượng: `)?.trim();
                const pid = Number(pidInput);
                const qty = Number(qtyInput);
                if (isNaN(pid) || isNaN(qty) || qty <= 0) {
                    console.log("Thông tin sản phẩm không hợp lệ!");
                    valid = false;
                    break;
                }
                productQuantities.push({ productId: pid, quantity: qty });
            }
            if (!valid) break;
            const order = store.createOrder(customerId, productQuantities);
            if (order) {
                console.log("Đã tạo đơn hàng thành công!");
            }
            break;
        }
        case 4: {
            const orderIdInput = prompt("Nhập ID đơn hàng cần hủy: ")?.trim();
            const orderId = Number(orderIdInput);
            if (isNaN(orderId)) {
                console.log("ID đơn hàng không hợp lệ!");
                break;
            }
            store.cancelOrder(orderId);
            break;
        }
        case 5:
            store.listAvailableProducts();
            break;
        case 6: {
            const customerIdInput = prompt("Nhập ID khách hàng: ")?.trim();
            const customerId = Number(customerIdInput);
            if (isNaN(customerId)) {
                console.log("ID khách hàng không hợp lệ!");
                break;
            }
            store.listCustomerOrders(customerId);
            break;
        }
        case 7:
            console.log("Tổng doanh thu:", store.calculateTotalRevenue(), "VND");
            break;
        case 8:
            store.countProductsByCategory();
            break;
        case 9: {
            const pidInput = prompt("Nhập ID sản phẩm: ")?.trim();
            const newStockInput = prompt("Nhập số lượng tồn mới: ")?.trim();
            const pid = Number(pidInput);
            const newStock = Number(newStockInput);
            if (isNaN(pid) || isNaN(newStock)) {
                console.log("Thông tin không hợp lệ!");
                break;
            }
            store.updateProductStock(pid, newStock);
            break;
        }
        case 10: {
            const typeInput = prompt("Tìm (C)ustomer hay (P)roduct? ")?.trim().toLowerCase();
            const idInput = prompt("Nhập ID: ")?.trim();
            const id = Number(idInput);
            if (isNaN(id) || (typeInput !== 'c' && typeInput !== 'p')) {
                console.log("Thông tin không hợp lệ!");
                break;
            }
            if (typeInput === "c") {
                const result = store.findCustomerById(id);
                if (result) {
                    result.getDetails();
                } else {
                    console.log("Không tìm thấy khách hàng!");
                }
            } else if (typeInput === "p") {
                const result = store.findProductById(id);
                console.log(result ? result.getProductInfo() : "Không tìm thấy sản phẩm!");
            }
            break;
        }
        case 11: {
            const pidInput = prompt("Nhập ID sản phẩm: ")?.trim();
            const pid = Number(pidInput);
            if (isNaN(pid)) {
                console.log("ID sản phẩm không hợp lệ!");
                break;
            }
            const product = store.findProductById(pid);
            console.log(product ? product.getProductInfo() : "Không tìm thấy sản phẩm!");
            break;
        }
        case 12:
            console.log("Thoát chương trình...");
            throw new Error("Kết thúc");
        default:
            console.log("Lựa chọn không hợp lệ!");
    }
}