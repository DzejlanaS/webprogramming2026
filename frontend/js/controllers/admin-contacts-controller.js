const AdminContactsController = {
  contacts: [],

  init: function () {
    AdminContactsController.load();

    $("#contacts-table")
      .on("click", ".btn-edit", function () {
        const id = $(this).data("id");
        AdminContactsController.openForm(AdminContactsController.contacts.find(c => c.id === id));
      })
      .on("click", ".btn-delete", function () { AdminContactsController.remove($(this).data("id")); });
    $("#message-form").on("submit", function (event) {
      event.preventDefault();
      AdminContactsController.save();
    });
  },

  load: function () {
    ContactService.getAll(function (contacts) {
      AdminContactsController.contacts = contacts;
      Utils.datatable("contacts-table", [
        { data: "name" },
        { data: "email" },
        { data: "subject" },
        { data: "message" },
        { data: "created_at", render: Utils.displayAs(Utils.formatDate) },
        { data: "id", orderable: false, className: "text-end text-nowrap", render: Utils.actionButtons }
      ], contacts);
    });
  },

  openForm: function (contact) {
    Utils.fillForm("#message-form", contact);
    Utils.showModal("#message-modal");
  },

  save: function () {
    if (!Utils.isValid("#message-form")) return;
    const contact = Utils.formData("#message-form");
    ContactService.update(contact.id, contact, function () {
      Utils.hideModal("#message-modal");
      toastr.success("The message was saved.");
      AdminContactsController.load();
    });
  },

  remove: function (id) {
    Utils.confirm("Do you want to delete this message?", function () {
      ContactService.remove(id, function () {
        toastr.success("The message was deleted.");
        AdminContactsController.load();
      });
    });
  }
};
