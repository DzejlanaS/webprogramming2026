const AdminOrdersController = {
  orderId: null,

  init: function () {
    AdminOrdersController.load();

    $("#orders-table")
      .on("click", ".btn-edit", function () { AdminOrdersController.open($(this).data("id")); })
      .on("click", ".btn-delete", function () { AdminOrdersController.remove($(this).data("id")); });
    $("#order-form").on("submit", function (event) {
      event.preventDefault();
      AdminOrdersController.save();
    });
    $("#order-items")
      .on("change", ".item-quantity", function () {
        AdminOrdersController.updateItem($(this).data("id"), $(this).val());
      })
      .on("click", ".btn-remove-item", function () { AdminOrdersController.removeItem($(this).data("id")); });
    $("#order-item-form").on("submit", function (event) {
      event.preventDefault();
      AdminOrdersController.addItem();
    });
  },

  load: function () {
    OrderService.getAll(function (orders) {
      Utils.datatable("orders-table", [
        { data: "order_number" },
        { data: "full_name" },
        { data: "city" },
        { data: "total_amount", render: Utils.displayAs(Utils.formatKM) },
        { data: "status", render: Utils.displayAs(Utils.statusPill) },
        { data: "order_date", render: Utils.displayAs(Utils.formatDate) },
        { data: "id", orderable: false, className: "text-end text-nowrap", render: Utils.actionButtons }
      ], orders);
    });
  },

  fillProducts: function (products) {
    $("#order-item-product").html(products.map(p => `<option value="${p.id}">${Utils.escape(p.name)} (${p.stock_quantity} in stock)</option>`).join(""));
  },

  open: function (id) {
    AdminOrdersController.orderId = id;
    AdminOrdersController.showOrder();
    Utils.showModal("#order-modal");
  },

  showOrder: function () {
    OrderService.getById(AdminOrdersController.orderId, function (order) {
      const isPending = order.status === "pending";
      const isFinal = order.status === "delivered" || order.status === "cancelled";
      $("#order-modal-title").text("Order " + order.order_number);
      Utils.fillForm("#order-form", order);
      $("#order-fields").prop("disabled", isFinal);
      $("#btn-save-order").toggleClass("d-none", isFinal);
      $("#order-item-form").toggleClass("d-none", !isPending);
      $("#order-total").text(Utils.formatKM(order.total_amount));
      $("#order-items").html(order.items.map(item => AdminOrdersController.renderItem(item, isPending)).join(""));
    });
  },

  renderItem: function (item, isPending) {
    const disabled = isPending ? "" : "disabled";
    return `
      <tr>
        <td>${Utils.escape(item.product_name)}</td>
        <td>${Utils.formatKM(item.unit_price)}</td>
        <td><input type="number" min="1" value="${item.quantity}" class="form-control form-control-sm item-quantity"
          data-id="${item.id}" aria-label="Quantity" ${disabled} /></td>
        <td>${Utils.formatKM(item.subtotal)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-danger btn-remove-item" data-id="${item.id}" title="Remove" ${disabled}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
  },

  save: function () {
    if (!Utils.isValid("#order-form")) return;
    OrderService.update(AdminOrdersController.orderId, Utils.formData("#order-form"), function () {
      Utils.hideModal("#order-modal");
      toastr.success("The order was saved.");
      AdminOrdersController.refresh();
    });
  },

  addItem: function () {
    const item = Utils.formData("#order-item-form");
    item.order_id = AdminOrdersController.orderId;
    OrderItemService.create(item, AdminOrdersController.itemsChanged);
  },

  updateItem: function (itemId, quantity) {
    OrderItemService.update(itemId, { quantity: quantity }, AdminOrdersController.itemsChanged, function (message) {
      toastr.error(message);
      AdminOrdersController.showOrder();
    });
  },

  removeItem: function (itemId) {
    OrderItemService.remove(itemId, AdminOrdersController.itemsChanged);
  },

  itemsChanged: function () {
    toastr.success("The order items were updated.");
    AdminOrdersController.showOrder();
    AdminOrdersController.refresh();
  },

  remove: function (id) {
    Utils.confirm("Do you want to delete this order?", function () {
      OrderService.remove(id, function () {
        toastr.success("The order was deleted.");
        AdminOrdersController.refresh();
      });
    });
  },

  refresh: function () {
    AdminOrdersController.load();
    AdminProductsController.load();
    AdminController.loadNumbers();
  }
};
