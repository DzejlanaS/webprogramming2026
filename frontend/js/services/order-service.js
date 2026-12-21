const OrderService = {
  getAll: function (onSuccess, onError) {
    RestClient.get("orders", onSuccess, onError);
  },

  getById: function (id, onSuccess, onError) {
    RestClient.get("orders/" + id, onSuccess, onError);
  },

  create: function (order, onSuccess, onError) {
    RestClient.post("orders", order, onSuccess, onError);
  },

  update: function (id, order, onSuccess, onError) {
    RestClient.put("orders/" + id, order, onSuccess, onError);
  },

  cancel: function (id, onSuccess, onError) {
    RestClient.put("orders/" + id + "/cancel", null, onSuccess, onError);
  },

  remove: function (id, onSuccess, onError) {
    RestClient.delete("orders/" + id, onSuccess, onError);
  }
};
