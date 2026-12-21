const AboutController = {
  init: function () {
    ProductService.getAll(function (products) {
      $("#stat-products").text(products.length);
      $("#stat-dogs").text(products.filter(p => p.pet_type !== "cat").length);
      $("#stat-cats").text(products.filter(p => p.pet_type !== "dog").length);
    });
    CategoryService.getAll(function (categories) {
      $("#stat-categories").text(categories.length);
    });
  }
};
