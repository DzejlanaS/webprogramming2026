const CartController = {
  products: [],

  init: function () {
    ProductService.getAll(function (products) {
      CartController.products = products;
      CartController.render();
    });

    $("#cart-body")
      .on("change", ".cart-quantity", function () {
        CartController.changeQuantity($(this).data("id"), Number($(this).val()));
      })
      .on("click", ".btn-remove", function () {
        Cart.remove($(this).data("id"));
        CartController.render();
      });
  },

  changeQuantity: function (productId, quantity) {
    const product = CartController.products.find(p => p.id === productId);
    if (!Number.isInteger(quantity) || quantity < 1) {
      toastr.error("Quantity must be a whole number of at least 1.");
    } else if (quantity > product.stock_quantity) {
      toastr.warning("Only " + product.stock_quantity + " in stock.");
    } else {
      Cart.setQuantity(productId, quantity);
    }
    CartController.render();
  },

  render: function () {
    const lines = Cart.getLines(CartController.products);
    $("#cart-empty").toggleClass("d-none", lines.length > 0);
    $("#cart-content").toggleClass("d-none", lines.length === 0);
    $("#cart-total").text(Utils.formatKM(Cart.getTotal(lines)));
    $("#cart-body").html(lines.map(function (line) {
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              <div class="thumb-sm">${Utils.productImage(line.image_url, line.product_name, 200)}</div>
              <a href="#/product/${line.product_id}" class="text-reset text-decoration-none">${Utils.escape(line.product_name)}</a>
            </div>
          </td>
          <td>${Utils.formatKM(line.price)}</td>
          <td><input type="number" min="1" max="${line.stock_quantity}" value="${line.quantity}"
            class="form-control form-control-sm cart-quantity" data-id="${line.product_id}" aria-label="Quantity" /></td>
          <td>${Utils.formatKM(line.subtotal)}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-danger btn-remove" data-id="${line.product_id}" title="Remove">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    }).join(""));
  }
};
