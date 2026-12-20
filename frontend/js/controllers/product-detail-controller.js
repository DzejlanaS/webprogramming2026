const ProductDetailController = {
  productId: null,

  init: function (params) {
    ProductDetailController.productId = Number(params[0]);
    ProductService.getById(ProductDetailController.productId, ProductDetailController.render, function (message) {
      toastr.error(message);
      window.location.hash = "#/shop";
    });

    $("#btn-add-product").on("click", function () {
      const input = $("#product-quantity");
      if (!input[0].reportValidity()) return;
      Cart.add(ProductDetailController.productId, Number(input.val()));
    });
    $("#btn-another-breed").on("click", ProductDetailController.loadBreedFacts);
  },

  render: function (product) {
    const inStock = product.stock_quantity > 0;
    document.title = product.name + " · Petly";
    $("#breadcrumb-name, #product-name").text(product.name);
    $("#product-category").text(product.category_name);
    $("#product-description").text(product.description || "");
    $("#product-price").text(Utils.formatKM(product.price));
    $("#product-image").html(Utils.productImage(product.image_url, product.name, 800));
    $("#product-stock")
      .toggleClass("text-success", inStock)
      .toggleClass("text-danger", !inStock)
      .text(inStock ? "In stock - " + product.stock_quantity + " available" : "Out of stock");
    $("#product-quantity").attr("max", product.stock_quantity);
    $("#btn-add-product").prop("disabled", !inStock);
    $("#product-detail").removeClass("d-none");
    ProductDetailController.loadBreedFacts();
  },

  loadBreedFacts: function () {
    $("#breed-facts").html('<p class="small text-muted mb-0">Loading breed facts...</p>');
    BreedFactService.getForProduct(ProductDetailController.productId, ProductDetailController.renderBreedFacts, function (message) {
      $("#breed-facts").html(`<p class="small text-muted mb-0">${Utils.escape(message)}</p>`);
    });
  },

  renderBreedFacts: function (result) {
    $("#breed-facts").html(result.facts.map(function (fact) {
      const details = [fact.breed_group, fact.life_span, fact.origin].filter(Boolean).join(" · ");
      return `
        <div class="d-flex gap-3 mb-3">
          <div class="breed-photo">${Utils.productImage(fact.image_url, fact.breed, 300)}</div>
          <div>
            <h3 class="h6 mb-1">${Utils.escape(fact.breed)} <span class="text-muted small">(${fact.animal})</span></h3>
            <p class="small mb-1">${Utils.escape(details)}</p>
            <p class="small text-muted mb-1">${Utils.escape(fact.temperament)}</p>
            <p class="small text-muted mb-0">${Utils.escape(fact.description)}</p>
          </div>
        </div>`;
    }).join(""));
  }
};
