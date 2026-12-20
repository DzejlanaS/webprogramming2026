const ShopController = {
  products: [],
  categoryId: null,

  init: function (params) {
    ShopController.products = [];
    ShopController.categoryId = Number(params[0]) || null;

    CategoryService.getAll(ShopController.renderCategories);
    ProductService.getAll(function (products) {
      ShopController.products = products;
      ShopController.render();
    }, function (message) {
      toastr.error(message);
      $("#shop-products").html('<p class="text-muted">Products could not be loaded.</p>');
    });

    $("#product-search").on("input", ShopController.render);
    $("#shop-categories").on("click", ".category-filter-btn", function () {
      ShopController.categoryId = $(this).data("id") || null;
      $("#shop-categories .category-filter-btn").removeClass("active");
      $(this).addClass("active");
      ShopController.render();
    });
    $("#shop-products").on("click", ".btn-add-to-cart", function () {
      Cart.add($(this).data("id"), 1);
    });
  },

  renderCategories: function (categories) {
    const all = [{ id: "", name: "All" }].concat(categories);
    $("#shop-categories").html(all.map(function (category) {
      const active = (category.id || null) === ShopController.categoryId ? "active" : "";
      return `<button class="category-filter-btn ${active}" data-id="${category.id}">${Utils.escape(category.name)}</button>`;
    }).join(""));
  },

  render: function () {
    const term = ($("#product-search").val() || "").trim().toLowerCase();
    const products = ShopController.products.filter(function (product) {
      const inCategory = ShopController.categoryId === null || product.category_id === ShopController.categoryId;
      return inCategory && product.name.toLowerCase().includes(term);
    });

    if (products.length === 0) {
      $("#shop-products").html('<p class="text-muted">No products found.</p>');
      return;
    }
    $("#shop-products").html(products.map((p, i) => Utils.productCard(p, i, "col-sm-6 col-lg-4")).join(""));
  }
};
