const HomeController = {
  init: function () {
    ProductService.getAll(function (products) {
      HomeController.renderProducts("#featured-products", products.filter(p => p.is_featured === 1));
      HomeController.renderProducts("#newest-products", products.slice(-4).reverse());
      CategoryService.getAll(function (categories) {
        HomeController.renderCategories(categories, products);
      });
    });

    $("#featured-products, #newest-products").on("click", ".btn-add-to-cart", function () {
      Cart.add($(this).data("id"), 1);
    });
  },

  renderProducts: function (container, products) {
    if (products.length === 0) {
      $(container).html('<p class="text-muted">No products to show yet.</p>');
      return;
    }
    $(container).html(products.map((p, i) => Utils.productCard(p, i, "col-sm-6 col-lg-3")).join(""));
  },

  renderCategories: function (categories, products) {
    $("#home-categories").html(categories.map(function (category, index) {
      const product = products.find(p => p.category_id === category.id && p.image_url);
      const name = `<span class="bento-label">${Utils.escape(category.name)}</span>`;
      if (index === 0 && product) {
        return `
          <a href="#/shop/${category.id}" class="bento-item bento-feature">
            ${Utils.productImage(product.image_url, category.name, 600)}
            ${name}
          </a>`;
      }
      return `
        <a href="#/shop/${category.id}" class="bento-item bento-plain">
          <i class="bi ${Utils.escape(category.icon)}"></i>
          ${name}
        </a>`;
    }).join(""));
  }
};
