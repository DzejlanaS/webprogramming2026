const AuthService = {
  register: function (data, onSuccess, onError) {
    RestClient.post("auth/register", data, onSuccess, onError);
  },

  login: function (credentials, onSuccess, onError) {
    RestClient.post("auth/login", credentials, onSuccess, onError);
  },

  getProfile: function (onSuccess, onError) {
    RestClient.get("auth/me", onSuccess, onError);
  },

  updateProfile: function (data, onSuccess, onError) {
    RestClient.put("auth/me", data, onSuccess, onError);
  },

  changePassword: function (data, onSuccess, onError) {
    RestClient.put("auth/password", data, onSuccess, onError);
  }
};
