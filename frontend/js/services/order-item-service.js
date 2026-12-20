const OrderItemService = {
  create: function (item, onSuccess, onError) {
    RestClient.post("order-items", item, onSuccess, onError);
  },

  update: function (id, item, onSuccess, onError) {
    RestClient.put("order-items/" + id, item, onSuccess, onError);
  },

  remove: function (id, onSuccess, onError) {
    RestClient.delete("order-items/" + id, onSuccess, onError);
  }
};
