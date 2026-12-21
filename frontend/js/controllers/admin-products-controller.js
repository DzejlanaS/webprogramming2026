const AdminProductsController = {
  products: [],

  init: function () {
    AdminProductsController.load();

    $("#btn-add-product").on("click", function () { AdminProductsController.openForm({ id: "" }); });
    $("#products-table")
      .on("click", ".btn-edit", function () {
        const id = $(this).data("id");
        AdminProductsController.openForm(AdminProductsController.products.find(p => p.id === id));
      })
      .on("click", ".btn-delete", function () { AdminProductsController.remove($(this).data("id")); })
      .on("change", ".featured-toggle", function () {
        AdminProductsController.setFeatured($(this).data("id"), $(this).is(":checked"));
      });
    $("#product-form").on("submit", function (event) {
      event.preventDefault();
      AdminProductsController.save();
    });
  },

  load: function () {
    ProductService.getAll(function (products) {
      AdminProductsController.products = products;
      $("#featured-count").text(products.filter(p => p.is_featured === 1).length);
      Utils.datatable("products-table", [
        { data: "is_featured", className: "text-center", render: AdminProductsController.renderFeatured },
        { data: "name" },
        { data: "category_name" },
        { data: "pet_type" },
        { data: "price", render: Utils.displayAs(Utils.formatKM) },
        { data: "stock_quantity" },
        { data: "id", orderable: false, className: "text-end text-nowrap", render: Utils.actionButtons }
      ], products);
      AdminOrdersController.fillProducts(products);
    });
  },

  renderFeatured: function (isFeatured, type, product) {
    if (type !== "display") return isFeatured;
    const checked = isFeatured === 1 ? "checked" : "";
    return `<input type="checkbox" class="form-check-input featured-toggle" data-id="${product.id}" title="Feature on homepage" ${checked} />`;
  },

  fillCategories: function (categories) {
    $("#product-category").html(categories.map(c => `<option value="${c.id}">${Utils.escape(c.name)}</option>`).join(""));
  },

  openForm: function (product) {
    Utils.fillForm("#product-form", product);
    $("#product-featured").prop("checked", product.is_featured === 1);
    $("#product-modal-title").text(product.id ? "Edit Product" : "Add Product");
    Utils.showModal("#product-modal");
  },

  save: function () {
    if (!Utils.isValid("#product-form")) return;
    const product = Utils.formData("#product-form");
    product.is_featured = $("#product-featured").is(":checked");

    const onSuccess = function () {
      Utils.hideModal("#product-modal");
      toastr.success("The product was saved.");
      AdminProductsController.refresh();
    };
    if (product.id) {
      ProductService.update(product.id, product, onSuccess);
    } else {
      ProductService.create(product, onSuccess);
    }
  },

  setFeatured: function (id, isFeatured) {
    ProductService.update(id, { is_featured: isFeatured }, function () {
      toastr.success("The homepage was updated.");
      AdminProductsController.load();
    }, function (message) {
      toastr.error(message);
      AdminProductsController.load();
    });
  },

  remove: function (id) {
    Utils.confirm("Do you want to delete this product?", function () {
      ProductService.remove(id, function () {
        toastr.success("The product was deleted.");
        AdminProductsController.refresh();
      });
    });
  },

  refresh: function () {
    AdminProductsController.load();
    AdminCategoriesController.load();
    AdminController.loadNumbers();
  }
};
