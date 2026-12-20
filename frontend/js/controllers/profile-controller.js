const ProfileController = {
  init: function () {
    AuthService.getProfile(ProfileController.renderUser);
    ProfileController.loadOrders();

    $("#profile-form").on("submit", function (event) {
      event.preventDefault();
      ProfileController.saveProfile();
    });
    $("#password-form").on("submit", function (event) {
      event.preventDefault();
      ProfileController.changePassword();
    });
    $("#my-orders-table")
      .on("click", ".btn-details", function () { ProfileController.showOrder($(this).data("id")); })
      .on("click", ".btn-cancel", function () { ProfileController.cancelOrder($(this).data("id")); });
  },

  renderUser: function (user) {
    $("#profile-initials").text(user.first_name[0] + user.last_name[0]);
    $("#profile-name").text(user.first_name + " " + user.last_name);
    $("#profile-email").text([user.email, user.city].filter(Boolean).join(" · "));
    Utils.fillForm("#profile-form", user);
  },

  loadOrders: function () {
    const userId = Auth.getUser().id;
    OrderService.getAll(function (orders) {
      Utils.datatable("my-orders-table", [
        { data: "order_number" },
        { data: "order_date", render: Utils.displayAs(Utils.formatDate) },
        { data: "total_amount", render: Utils.displayAs(Utils.formatKM) },
        { data: "status", render: Utils.displayAs(Utils.statusPill) },
        { data: null, orderable: false, className: "text-end text-nowrap", render: ProfileController.renderButtons }
      ], orders.filter(order => order.user_id === userId));
    });

    if (Auth.isAdmin()) return;
    DashboardService.get(function (numbers) {
      $("#my-orders-count").text(numbers.orders);
      $("#my-pending-count").text(numbers.pending_orders);
      $("#my-total-spent").text(Utils.formatKM(numbers.total_spent));
    });
  },

  renderButtons: function (order) {
    const cancel = order.status === "pending"
      ? `<button class="btn btn-sm btn-outline-danger btn-cancel" data-id="${order.id}">Cancel</button>`
      : "";
    return `<button class="btn btn-sm btn-outline-secondary btn-details" data-id="${order.id}">Details</button> ${cancel}`;
  },

  showOrder: function (id) {
    OrderService.getById(id, function (order) {
      $("#my-order-title").text("Order " + order.order_number);
      $("#my-order-address").text(order.full_name + ", " + order.street + ", " + order.city + " " + order.postal_code);
      $("#my-order-items").html(Utils.orderLines(order.items));
      $("#my-order-total").text(Utils.formatKM(order.total_amount));
      Utils.showModal("#my-order-modal");
    });
  },

  cancelOrder: function (id) {
    Utils.confirm("Do you want to cancel this order?", function () {
      OrderService.cancel(id, function (order) {
        toastr.success("Order " + order.order_number + " was cancelled.");
        ProfileController.loadOrders();
      });
    });
  },

  saveProfile: function () {
    if (!Utils.isValid("#profile-form")) return;
    AuthService.updateProfile(Utils.formData("#profile-form"), function (response) {
      Auth.saveToken(response.token);
      App.showUser();
      ProfileController.renderUser(response.user);
      toastr.success("Your profile was saved.");
    });
  },

  changePassword: function () {
    if (!Utils.isValid("#password-form")) return;
    const data = Utils.formData("#password-form");
    if (data.new_password !== data.confirm_password) {
      toastr.error("The new passwords do not match.");
      return;
    }
    AuthService.changePassword(data, function () {
      Utils.fillForm("#password-form", {});
      toastr.success("Your password was changed.");
    });
  }
};
