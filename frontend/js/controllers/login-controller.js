const LoginController = {
  init: function () {
    $("#login-form").on("submit", function (event) {
      event.preventDefault();
      if (!Utils.isValid("#login-form")) return;
      AuthService.login(Utils.formData("#login-form"), LoginController.enter);
    });
  },

  enter: function (response) {
    Auth.clear();
    const guestItems = Cart.getItems();
    Cart.clear();
    Auth.saveToken(response.token);
    Cart.merge(guestItems);
    toastr.success("Welcome, " + response.user.first_name + "!");
    const home = Auth.isAdmin() ? "#/admin" : "#/";
    window.location.hash = Auth.returnTo || home;
    Auth.returnTo = null;
  }
};
