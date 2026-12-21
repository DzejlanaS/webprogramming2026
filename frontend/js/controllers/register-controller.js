const RegisterController = {
  init: function () {
    $("#register-form").on("submit", function (event) {
      event.preventDefault();
      if (!Utils.isValid("#register-form")) return;
      const data = Utils.formData("#register-form");
      if (data.password !== data.confirm_password) {
        toastr.error("The passwords do not match.");
        return;
      }
      AuthService.register(data, LoginController.enter);
    });
  }
};
