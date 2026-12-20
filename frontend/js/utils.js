const Utils = {
  escape: function (value) {
    return $("<div>").text(value ?? "").html().replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  formatKM: function (amount) {
    return Number(amount).toFixed(2).replace(".", ",") + " KM";
  },

  formatDate: function (value) {
    return value.slice(0, 10).split("-").reverse().join("/");
  },

  statusPill: function (status) {
    return `<span class="status-pill status-${Utils.escape(status)}">${Utils.escape(status)}</span>`;
  },

  productImage: function (url, name, width) {
    if (!url) return '<span class="photo-empty"><i class="bi bi-image"></i></span>';
    const isPlainUnsplash = url.includes("images.unsplash.com") && !url.includes("?");
    const source = isPlainUnsplash ? `${url}?auto=format&fit=crop&w=${width}&q=80` : url;
    return `<img src="${Utils.escape(source)}" alt="${Utils.escape(name)}" loading="lazy" />`;
  },

  productCard: function (product, index, columnClass) {
    const tilt = index % 2 === 0 ? "photo-tilt-a" : "photo-tilt-b";
    const soldOut = product.stock_quantity === 0;
    return `
      <div class="${columnClass}">
        <div class="card card-petly card-hover h-100 p-3">
          <span class="badge badge-petly align-self-start mb-2">${Utils.escape(product.category_name)}</span>
          <a href="#/product/${product.id}" class="photo-frame ${tilt} mb-3 d-block">
            ${Utils.productImage(product.image_url, product.name, 500)}
          </a>
          <h3 class="h6 mb-1">${Utils.escape(product.name)}</h3>
          <p class="text-muted small mb-2">${Utils.escape(product.description)}</p>
          <div class="d-flex justify-content-between align-items-center mt-auto">
            <span class="fw-bold text-petly-primary">${Utils.formatKM(product.price)}</span>
            <div class="d-flex gap-2">
              <a href="#/product/${product.id}" class="btn btn-sm btn-petly-outline btn-card">View</a>
              <button class="btn btn-sm btn-petly-primary btn-card btn-add-to-cart" data-id="${product.id}"
                title="${soldOut ? "Out of stock" : "Add to cart"}" ${soldOut ? "disabled" : ""}>
                <i class="bi bi-cart-plus"></i>
              </button>
            </div>
          </div>
        </div>
      </div>`;
  },

  orderLines: function (items) {
    return items.map(function (item) {
      return `
        <div class="d-flex justify-content-between align-items-center small mb-2">
          <span class="d-flex align-items-center gap-2">
            <span class="thumb-sm thumb-xs">${Utils.productImage(item.image_url, item.product_name, 200)}</span>
            ${Utils.escape(item.product_name)} <span class="text-muted">x${item.quantity}</span>
          </span>
          <span>${Utils.formatKM(item.subtotal)}</span>
        </div>`;
    }).join("");
  },

  actionButtons: function (id) {
    return `
      <button class="btn btn-sm btn-outline-secondary btn-edit" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>`;
  },

  formData: function (selector) {
    const data = {};
    $(selector).serializeArray().forEach(function (field) {
      data[field.name] = field.value;
    });
    return data;
  },

  fillForm: function (selector, data) {
    const form = $(selector);
    if (form.length === 0) return;
    form.removeClass("was-validated")[0].reset();
    Object.keys(data).forEach(function (name) {
      form.find(`[name="${name}"]`).val(data[name]);
    });
  },

  isValid: function (selector) {
    const form = $(selector);
    form.addClass("was-validated");
    form.find("input:invalid, select:invalid, textarea:invalid").first().trigger("focus");
    return form[0].checkValidity();
  },

  displayAs: function (format) {
    return function (value, type) {
      return type === "display" ? format(value) : value;
    };
  },

  datatable: function (id, columns, data) {
    const table = $("#" + id);
    if (table.length === 0) return;
    if ($.fn.DataTable.isDataTable(table)) {
      table.DataTable().clear().rows.add(data).draw(false);
      return;
    }
    table.DataTable({
      columns: columns,
      columnDefs: [{ targets: "_all", render: DataTable.render.text() }],
      data: data,
      order: [],
      autoWidth: false
    });
  },

  confirm: function (message, onConfirm) {
    const modal = bootstrap.Modal.getOrCreateInstance("#confirm-modal");
    $("#confirm-message").text(message);
    $("#confirm-button").off("click").on("click", function () {
      modal.hide();
      onConfirm();
    });
    modal.show();
  },

  showModal: function (selector) {
    bootstrap.Modal.getOrCreateInstance(selector).show();
  },

  hideModal: function (selector) {
    bootstrap.Modal.getOrCreateInstance(selector).hide();
  },

  block: function () {
    $.blockUI({
      message: '<div class="spinner-border text-light" role="status"></div>',
      css: { border: "none", background: "none" },
      baseZ: 2000,
      fadeIn: 0,
      fadeOut: 0
    });
  },

  unblock: function () {
    $.unblockUI({ fadeOut: 0 });
  }
};
