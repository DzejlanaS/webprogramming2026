const AdminController = {
  init: function () {
    AdminController.loadNumbers();
    AdminProductsController.init();
    AdminCategoriesController.init();
    AdminOrdersController.init();
    AdminUsersController.init();
    AdminContactsController.init();
  },

  loadNumbers: function () {
    DashboardService.get(function (numbers) {
      $("#total-products").text(numbers.products);
      $("#total-orders").text(numbers.orders + " (" + numbers.pending_orders + " pending)");
      $("#total-customers").text(numbers.customers);
      $("#total-revenue").text(Utils.formatKM(numbers.revenue));
    });
  }
};
