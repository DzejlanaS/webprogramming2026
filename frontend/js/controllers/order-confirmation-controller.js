const OrderConfirmationController = {
  init: function (params) {
    OrderService.getById(Number(params[0]), OrderConfirmationController.render, function (message) {
      toastr.error(message);
      window.location.hash = "#/profile";
    });
  },

  render: function (order) {
    $("#order-customer").text(order.full_name);
    $("#order-number").text(order.order_number);
    $("#order-address").text(order.street + ", " + order.city + " " + order.postal_code + ", Bosnia and Herzegovina");
    $("#order-phone").text(order.phone);
    $("#order-items").html(Utils.orderLines(order.items));
    $("#order-total").text(Utils.formatKM(order.total_amount));
    $("#order-confirmation").removeClass("d-none");
  }
};
