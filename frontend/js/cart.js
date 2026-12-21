const Cart = {
  getKey: function () {
    const user = Auth.getUser();
    return "petly_cart_" + (user ? user.id : "guest");
  },

  getItems: function () {
    return JSON.parse(localStorage.getItem(Cart.getKey())) || [];
  },

  saveItems: function (items) {
    localStorage.setItem(Cart.getKey(), JSON.stringify(items));
    Cart.updateBadge();
  },

  add: function (productId, quantity) {
    Cart.merge([{ product_id: productId, quantity: quantity }]);
    toastr.success("Added to your cart.");
  },

  merge: function (newItems) {
    const items = Cart.getItems();
    newItems.forEach(function (newItem) {
      const existing = items.find(item => item.product_id === newItem.product_id);
      if (existing) {
        existing.quantity += newItem.quantity;
      } else {
        items.push(newItem);
      }
    });
    Cart.saveItems(items);
  },

  setQuantity: function (productId, quantity) {
    const items = Cart.getItems();
    items.find(item => item.product_id === productId).quantity = quantity;
    Cart.saveItems(items);
  },

  remove: function (productId) {
    Cart.saveItems(Cart.getItems().filter(item => item.product_id !== productId));
  },

  clear: function () {
    Cart.saveItems([]);
  },

  updateBadge: function () {
    const count = Cart.getItems().reduce((sum, item) => sum + item.quantity, 0);
    $("#cart-badge").text(count);
  },

  getLines: function (products) {
    const lines = [];
    Cart.getItems().forEach(function (item) {
      const product = products.find(p => p.id === item.product_id);
      if (!product) {
        Cart.remove(item.product_id);
        return;
      }
      lines.push({
        product_id: product.id,
        product_name: product.name,
        image_url: product.image_url,
        price: product.price,
        stock_quantity: product.stock_quantity,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      });
    });
    return lines;
  },

  getTotal: function (lines) {
    return lines.reduce((sum, line) => sum + line.subtotal, 0);
  }
};
