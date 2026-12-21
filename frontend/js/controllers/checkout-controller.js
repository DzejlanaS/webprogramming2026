const CheckoutController = {
  init: function () {
    ProductService.getAll(CheckoutController.renderSummary);
    AuthService.getProfile(function (user) {
      user.full_name = user.first_name + " " + user.last_name;
      Utils.fillForm("#checkout-form", user);
    });

    $("#checkout-form").on("submit", function (event) {
      event.preventDefault();
      CheckoutController.placeOrder();
    });
  },

  renderSummary: function (products) {
    const lines = Cart.getLines(products);
    $("#checkout-total").text(Utils.formatKM(Cart.getTotal(lines)));
    $("#btn-place-order").prop("disabled", lines.length === 0);
    if (lines.length === 0) {
      $("#checkout-items").html('<p class="text-muted mb-0">Your cart is empty. <a href="#/shop">Go shopping</a>.</p>');
      return;
    }
    $("#checkout-items").html(Utils.orderLines(lines));
  },

  placeOrder: function () {
    if (!Utils.isValid("#checkout-form")) return;
    const order = Utils.formData("#checkout-form");
    order.items = Cart.getItems();
    OrderService.create(order, function (created) {
      Cart.clear();
      window.location.hash = "#/order-confirmation/" + created.id;
    });
  }
};
