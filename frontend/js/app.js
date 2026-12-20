const CONTROLLERS = {
  "home": HomeController,
  "shop": ShopController,
  "product-detail": ProductDetailController,
  "cart": CartController,
  "checkout": CheckoutController,
  "order-confirmation": OrderConfirmationController,
  "login": LoginController,
  "register": RegisterController,
  "profile": ProfileController,
  "about": AboutController,
  "contact": ContactController,
  "admin": AdminController
};

const TITLES = {
  "home": "Petly - Everything Your Pet Needs",
  "shop": "Shop · Petly",
  "product-detail": "Product Details · Petly",
  "cart": "Your Cart · Petly",
  "checkout": "Checkout · Petly",
  "order-confirmation": "Order Confirmed · Petly",
  "login": "Login · Petly",
  "register": "Register · Petly",
  "profile": "My Profile · Petly",
  "about": "About Us · Petly",
  "contact": "Contact Us · Petly",
  "admin": "Admin Dashboard · Petly",
  "not-found": "Page Not Found · Petly"
};

const App = {
  LOGIN_VIEWS: ["checkout", "order-confirmation", "profile", "admin"],
  ADMIN_VIEWS: ["admin"],

  init: function () {
    toastr.options = { positionClass: "toast-bottom-right", escapeHtml: true };
    $("#btn-logout").on("click", Auth.logout);
    $("#app").on("click", ".btn-show-password", App.togglePassword);
    $(window).on("hashchange", App.render);
    App.render();
  },

  render: async function () {
    const hash = window.location.hash;
    const [route, ...params] = hash.replace(/^#\/?/, "").split("/");
    let view = route || "home";
    if (view === "product") view = "product-detail";
    if (!CONTROLLERS[view]) view = "not-found";

    App.closeModals();
    App.showUser();
    if (!App.canOpen(view)) return;

    let html = '<p class="p-5 text-center text-muted">Could not load this page.</p>';
    try {
      const response = await fetch("views/" + view + ".html");
      html = await response.text();
    } catch (error) {
      console.error(error);
    }
    if (hash !== window.location.hash) return;

    $("#app").html(html);
    document.title = TITLES[view];
    window.scrollTo(0, 0);
    $("[data-route]").removeClass("active").filter(`[data-route="${view}"]`).addClass("active");
    bootstrap.Collapse.getOrCreateInstance("#mainNav", { toggle: false }).hide();
    if (CONTROLLERS[view]) CONTROLLERS[view].init(params);
  },

  canOpen: function (view) {
    if (App.LOGIN_VIEWS.includes(view) && !Auth.isLoggedIn()) {
      toastr.info("Please log in to continue.");
      Auth.goToLogin();
      return false;
    }
    if (App.ADMIN_VIEWS.includes(view) && !Auth.isAdmin()) {
      toastr.error("This page is only available to admins.");
      window.location.hash = "#/";
      return false;
    }
    return true;
  },

  showUser: function () {
    const user = Auth.getUser();
    $("body")
      .removeClass("role-guest role-customer role-admin")
      .addClass("role-" + (user ? user.role : "guest"));
    $("#account-name").text(user ? user.first_name : "Account");
    Cart.updateBadge();
  },

  togglePassword: function () {
    const input = $(this).siblings("input");
    const isHidden = input.attr("type") === "password";
    input.attr("type", isHidden ? "text" : "password");
    $(this).find("i").toggleClass("bi-eye bi-eye-slash");
  },

  closeModals: function () {
    $(".modal.show").each(function () {
      bootstrap.Modal.getInstance(this).hide();
    });
    $(".modal-backdrop").remove();
    $("body").removeClass("modal-open").css({ overflow: "", paddingRight: "" });
  }
};

App.init();
