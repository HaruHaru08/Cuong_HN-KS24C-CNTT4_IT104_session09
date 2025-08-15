var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
let id = 0;
class Customer {
    constructor(name, email, shippingAddress) {
        this.id = auto_incrementId();
        this.name = name;
        this.email = email;
        this.shippingAddress = shippingAddress;
    }
    getDetails() {
        console.log(`ID khách hàng: ${this.id}, Tên Khách Hàng: ${this.name}, Email: ${this.email}, Địa chỉ giao hàng: ${this.shippingAddress}`);
    }
}
function auto_incrementId() {
    return id++;
}
class Product {
    constructor(name, price, stock) {
        this.id = auto_incrementId();
        this.name = name;
        this.price = price;
        this.stock = stock;
    }
    sell(quantity) {
        this.stock -= quantity;
        console.log(`Số lượng còn lại trong kho của ${this.name} là: ${this.stock}`);
    }
    restock(quantity) {
        this.stock += quantity;
        console.log(`Số lượng trong kho của ${this.name} là: ${this.stock}`);
    }
}
class ElectronicsProduct extends Product {
    constructor(name, price, stock, warrantyPeriod) {
        super(name, price, stock);
        this.warrantyPeriod = warrantyPeriod;
    }
    getProductInfo() {
        return `Tên sản phẩm: ${this.name}, Giá tiền: ${this.price}, Số lượng: ${this.stock}, Thời gian bảo hành: ${this.warrantyPeriod}`;
    }
    getShippingCost(distance) {
        return 50000;
    }
    getCategory() {
        return "Electronics";
    }
}
class ClothingProduct extends Product {
    constructor(name, price, stock, size, color) {
        super(name, price, stock);
        this.size = size;
        this.color = color;
    }
    getProductInfo() {
        return `Tên sản phẩm: ${this.name}, Giá tiền: ${this.price}, Số lượng: ${this.stock}, Kích cỡ: ${this.size}, Màu sắc: ${this.color}`;
    }
    getShippingCost(distance) {
        return 25000;
    }
    getCategory() {
        return "Clothing";
    }
}
class Order {
    constructor(customer, products) {
        this.orderId = auto_incrementId();
        this.customer = customer;
        this.products = products;
        this.totalAmount = this.getTotal();
    }
    getTotal() {
        let total = this.products.reduce((sum, item) => sum += item.product.price * item.quantity, 0);
        return total;
    }
    getDetails() {
        console.log(`Mã đơn hàng: ${this.orderId}, Thông tin khách hàng: `);
        this.customer.getDetails();
        console.log(`Danh sách các sản phẩm: `, this.products);
        console.log(`Tổng giá trị: ${this.totalAmount}`);
    }
}
class Store {
    constructor() {
        this.products = [];
        this.customers = [];
        this.orders = [];
    }
    addProduct(product) {
        this.products.push(product);
    }
    addCustomer(name, email, address) {
        this.customers.push(new Customer(name, email, address));
    }
    createOrder(customerId, productQuantities) {
        const idAdd = this.customers.find(item => item.id === customerId);
        if (!idAdd) {
            console.log("Không tìm thấy khách hàng");
            return null;
        }
        const orderProduct = [];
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
    cancelOrder(orderId) {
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
    listAvailableProducts() {
        this.products.filter(item => item.stock > 0).forEach(item => console.log(item.getProductInfo()));
    }
    listCustomerOrders(customerId) {
        this.orders.filter(item => item.customer.id === customerId).forEach(item => item.getDetails());
    }
    calculateTotalRevenue() {
        return this.orders.reduce((sum, total) => sum + total.totalAmount, 0);
    }
    countProductsByCategory() {
        const categoryCount = this.products.reduce((acc, product) => {
            const category = product.getCategory();
            if (acc[category]) {
                acc[category]++;
            }
            else {
                acc[category] = 1;
            }
            return acc;
        }, {});
        console.log("Thống kê sản phẩm theo danh mục: ", categoryCount);
    }
    updateProductStock(productId, newStock) {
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
    showCustomerById(customerId) {
        const customer = this.customers.find(item => item.id === customerId);
        console.log(customer ? customer.getDetails() : "Không tìm thấy khách hàng");
    }
    showProductById(productId) {
        const product = this.products.find(item => item.id === productId);
        console.log(product ? product.getProductInfo() : "Không tìm thấy sản phẩm");
    }
    viewProductInfo(productId) {
        this.showProductById(productId);
    }
    findCustomerById(id) {
        return this.customers.find(c => c.id === id) || null;
    }
    findProductById(id) {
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
            const name = ((_a = prompt("Nhập tên khách hàng: ")) === null || _a === void 0 ? void 0 : _a.trim()) || "";
            const email = ((_b = prompt("Nhập email: ")) === null || _b === void 0 ? void 0 : _b.trim()) || "";
            const address = ((_c = prompt("Nhập địa chỉ giao hàng: ")) === null || _c === void 0 ? void 0 : _c.trim()) || "";
            if (!name || !email || !address) {
                console.log("Thông tin khách hàng không đầy đủ!");
                break;
            }
            store.addCustomer(name, email, address);
            console.log("Đã thêm khách hàng thành công!");
            break;
        }
        case 2: {
            const typeInput = (_d = prompt("Chọn loại sản phẩm: 1. Đồ điện tử | 2. Quần áo\nNhập lựa chọn: ")) === null || _d === void 0 ? void 0 : _d.trim();
            const type = Number(typeInput);
            if (isNaN(type) || (type !== 1 && type !== 2)) {
                console.log("Loại sản phẩm không hợp lệ!");
                break;
            }
            const name = ((_e = prompt("Tên sản phẩm: ")) === null || _e === void 0 ? void 0 : _e.trim()) || "";
            const priceInput = (_f = prompt("Giá sản phẩm: ")) === null || _f === void 0 ? void 0 : _f.trim();
            const stockInput = (_g = prompt("Số lượng tồn: ")) === null || _g === void 0 ? void 0 : _g.trim();
            const price = Number(priceInput);
            const stock = Number(stockInput);
            if (!name || isNaN(price) || price <= 0 || isNaN(stock) || stock < 0) {
                console.log("Thông tin sản phẩm không hợp lệ!");
                break;
            }
            if (type === 1) {
                const warrantyInput = (_h = prompt("Thời gian bảo hành (tháng): ")) === null || _h === void 0 ? void 0 : _h.trim();
                const warranty = Number(warrantyInput);
                if (isNaN(warranty) || warranty < 0) {
                    console.log("Thời gian bảo hành không hợp lệ!");
                    break;
                }
                store.addProduct(new ElectronicsProduct(name, price, stock, warranty));
            }
            else if (type === 2) {
                const size = ((_j = prompt("Kích cỡ: ")) === null || _j === void 0 ? void 0 : _j.trim()) || "";
                const color = ((_k = prompt("Màu sắc: ")) === null || _k === void 0 ? void 0 : _k.trim()) || "";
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
            const customerIdInput = (_l = prompt("Nhập ID khách hàng: ")) === null || _l === void 0 ? void 0 : _l.trim();
            const customerId = Number(customerIdInput);
            if (isNaN(customerId)) {
                console.log("ID khách hàng không hợp lệ!");
                break;
            }
            const numItemsInput = (_m = prompt("Số sản phẩm muốn mua: ")) === null || _m === void 0 ? void 0 : _m.trim();
            const numItems = Number(numItemsInput);
            if (isNaN(numItems) || numItems <= 0) {
                console.log("Số lượng sản phẩm không hợp lệ!");
                break;
            }
            const productQuantities = [];
            let valid = true;
            for (let i = 0; i < numItems; i++) {
                const pidInput = (_o = prompt(`ID sản phẩm ${i + 1}: `)) === null || _o === void 0 ? void 0 : _o.trim();
                const qtyInput = (_p = prompt(`Số lượng: `)) === null || _p === void 0 ? void 0 : _p.trim();
                const pid = Number(pidInput);
                const qty = Number(qtyInput);
                if (isNaN(pid) || isNaN(qty) || qty <= 0) {
                    console.log("Thông tin sản phẩm không hợp lệ!");
                    valid = false;
                    break;
                }
                productQuantities.push({ productId: pid, quantity: qty });
            }
            if (!valid)
                break;
            const order = store.createOrder(customerId, productQuantities);
            if (order) {
                console.log("Đã tạo đơn hàng thành công!");
            }
            break;
        }
        case 4: {
            const orderIdInput = (_q = prompt("Nhập ID đơn hàng cần hủy: ")) === null || _q === void 0 ? void 0 : _q.trim();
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
            const customerIdInput = (_r = prompt("Nhập ID khách hàng: ")) === null || _r === void 0 ? void 0 : _r.trim();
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
            const pidInput = (_s = prompt("Nhập ID sản phẩm: ")) === null || _s === void 0 ? void 0 : _s.trim();
            const newStockInput = (_t = prompt("Nhập số lượng tồn mới: ")) === null || _t === void 0 ? void 0 : _t.trim();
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
            const typeInput = (_u = prompt("Tìm (C)ustomer hay (P)roduct? ")) === null || _u === void 0 ? void 0 : _u.trim().toLowerCase();
            const idInput = (_v = prompt("Nhập ID: ")) === null || _v === void 0 ? void 0 : _v.trim();
            const id = Number(idInput);
            if (isNaN(id) || (typeInput !== 'c' && typeInput !== 'p')) {
                console.log("Thông tin không hợp lệ!");
                break;
            }
            if (typeInput === "c") {
                const result = store.findCustomerById(id);
                if (result) {
                    result.getDetails();
                }
                else {
                    console.log("Không tìm thấy khách hàng!");
                }
            }
            else if (typeInput === "p") {
                const result = store.findProductById(id);
                console.log(result ? result.getProductInfo() : "Không tìm thấy sản phẩm!");
            }
            break;
        }
        case 11: {
            const pidInput = (_w = prompt("Nhập ID sản phẩm: ")) === null || _w === void 0 ? void 0 : _w.trim();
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
