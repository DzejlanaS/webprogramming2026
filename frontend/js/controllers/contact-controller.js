const ContactController = {
  init: function () {
    ContactController.fillUser();
    $("#contact-form").on("submit", function (event) {
      event.preventDefault();
      if (!Utils.isValid("#contact-form")) return;
      ContactService.create(Utils.formData("#contact-form"), function () {
        toastr.success("Thank you! Your message was sent.");
        Utils.fillForm("#contact-form", {});
        ContactController.fillUser();
      });
    });
  },

  fillUser: function () {
    if (!Auth.isLoggedIn()) return;
    AuthService.getProfile(function (user) {
      Utils.fillForm("#contact-form", { name: user.first_name + " " + user.last_name, email: user.email });
    });
  }
};
