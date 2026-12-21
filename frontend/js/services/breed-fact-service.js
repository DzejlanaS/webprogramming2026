const BreedFactService = {
  getForProduct: function (productId, onSuccess, onError) {
    RestClient.get("products/" + productId + "/breed-facts", onSuccess, onError);
  }
};
