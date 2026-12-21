const AdminCategoriesController = {
  categories: [],

  init: function () {
    AdminCategoriesController.load();

    $("#btn-add-category").on("click", function () { AdminCategoriesController.openForm({ id: "" }); });
    $("#categories-table")
      .on("click", ".btn-edit", function () {
        const id = $(this).data("id");
        AdminCategoriesController.openForm(AdminCategoriesController.categories.find(c => c.id === id));
      })
      .on("click", ".btn-delete", function () { AdminCategoriesController.remove($(this).data("id")); });
    $("#category-form").on("submit", function (event) {
      event.preventDefault();
      AdminCategoriesController.save();
    });
  },

  load: function () {
    CategoryService.getAll(function (categories) {
      AdminCategoriesController.categories = categories;
      Utils.datatable("categories-table", [
        { data: "icon", orderable: false, className: "text-center", render: Utils.displayAs(icon => `<i class="bi ${Utils.escape(icon)} fs-5"></i>`) },
        { data: "name" },
        { data: "description" },
        { data: "product_count" },
        { data: "id", orderable: false, className: "text-end text-nowrap", render: Utils.actionButtons }
      ], categories);
      AdminProductsController.fillCategories(categories);
    });
  },

  openForm: function (category) {
    Utils.fillForm("#category-form", category);
    $("#category-modal-title").text(category.id ? "Edit Category" : "Add Category");
    Utils.showModal("#category-modal");
  },

  save: function () {
    if (!Utils.isValid("#category-form")) return;
    const category = Utils.formData("#category-form");

    const onSuccess = function () {
      Utils.hideModal("#category-modal");
      toastr.success("The category was saved.");
      AdminCategoriesController.load();
      AdminProductsController.load();
    };
    if (category.id) {
      CategoryService.update(category.id, category, onSuccess);
    } else {
      CategoryService.create(category, onSuccess);
    }
  },

  remove: function (id) {
    Utils.confirm("Do you want to delete this category?", function () {
      CategoryService.remove(id, function () {
        toastr.success("The category was deleted.");
        AdminCategoriesController.load();
      });
    });
  }
};
