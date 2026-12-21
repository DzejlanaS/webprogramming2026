const AdminUsersController = {
  users: [],

  init: function () {
    AdminUsersController.load();

    $("#btn-add-user").on("click", function () { AdminUsersController.openForm({ id: "" }); });
    $("#users-table")
      .on("click", ".btn-edit", function () {
        const id = $(this).data("id");
        AdminUsersController.openForm(AdminUsersController.users.find(u => u.id === id));
      })
      .on("click", ".btn-delete", function () { AdminUsersController.remove($(this).data("id")); });
    $("#user-form").on("submit", function (event) {
      event.preventDefault();
      AdminUsersController.save();
    });
  },

  load: function () {
    UserService.getAll(function (users) {
      AdminUsersController.users = users;
      Utils.datatable("users-table", [
        { data: "first_name" },
        { data: "last_name" },
        { data: "email" },
        { data: "role" },
        { data: "city" },
        { data: "created_at", render: Utils.displayAs(Utils.formatDate) },
        { data: "id", orderable: false, className: "text-end text-nowrap", render: Utils.actionButtons }
      ], users);
    });
  },

  openForm: function (user) {
    Utils.fillForm("#user-form", user);
    $("#user-password").prop("required", !user.id);
    $("#user-password-hint").toggleClass("d-none", !user.id);
    $("#user-modal-title").text(user.id ? "Edit User" : "Add User");
    Utils.showModal("#user-modal");
  },

  save: function () {
    if (!Utils.isValid("#user-form")) return;
    const user = Utils.formData("#user-form");
    if (user.password === "") delete user.password;

    const onSuccess = function () {
      Utils.hideModal("#user-modal");
      toastr.success("The user was saved.");
      AdminUsersController.refresh();
    };
    if (user.id) {
      UserService.update(user.id, user, onSuccess);
    } else {
      UserService.create(user, onSuccess);
    }
  },

  remove: function (id) {
    Utils.confirm("Do you want to delete this user?", function () {
      UserService.remove(id, function () {
        toastr.success("The user was deleted.");
        AdminUsersController.refresh();
      });
    });
  },

  refresh: function () {
    AdminUsersController.load();
    AdminController.loadNumbers();
  }
};
