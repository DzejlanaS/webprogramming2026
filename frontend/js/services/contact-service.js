const ContactService = {
  getAll: function (onSuccess, onError) {
    RestClient.get("contacts", onSuccess, onError);
  },

  create: function (contact, onSuccess, onError) {
    RestClient.post("contacts", contact, onSuccess, onError);
  },

  update: function (id, contact, onSuccess, onError) {
    RestClient.put("contacts/" + id, contact, onSuccess, onError);
  },

  remove: function (id, onSuccess, onError) {
    RestClient.delete("contacts/" + id, onSuccess, onError);
  }
};
