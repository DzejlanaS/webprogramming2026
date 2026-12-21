const Auth = {
  TOKEN_KEY: "petly_token",
  returnTo: null,

  getToken: function () {
    return localStorage.getItem(Auth.TOKEN_KEY);
  },

  saveToken: function (token) {
    localStorage.setItem(Auth.TOKEN_KEY, token);
  },

  clear: function () {
    localStorage.removeItem(Auth.TOKEN_KEY);
  },

  getUser: function () {
    const token = Auth.getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.exp * 1000 > Date.now()) return payload.user;
    } catch (error) {
      console.error(error);
    }
    Auth.clear();
    return null;
  },

  isLoggedIn: function () {
    return Auth.getUser() !== null;
  },

  isAdmin: function () {
    const user = Auth.getUser();
    return user !== null && user.role === "admin";
  },

  goToLogin: function () {
    if (window.location.hash !== "#/login") Auth.returnTo = window.location.hash;
    window.location.hash = "#/login";
  },

  logout: function () {
    Auth.clear();
    Auth.returnTo = null;
    window.location.hash = "#/login";
  }
};
