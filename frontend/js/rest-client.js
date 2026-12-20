const RestClient = {
  get: function (url, onSuccess, onError) {
    RestClient.request("GET", url, null, onSuccess, onError);
  },

  post: function (url, data, onSuccess, onError) {
    RestClient.request("POST", url, data, onSuccess, onError);
  },

  put: function (url, data, onSuccess, onError) {
    RestClient.request("PUT", url, data, onSuccess, onError);
  },

  delete: function (url, onSuccess, onError) {
    RestClient.request("DELETE", url, null, onSuccess, onError);
  },

  request: function (method, url, data, onSuccess, onError) {
    $.ajax({
      url: Constants.API_BASE_URL + url,
      type: method,
      contentType: "application/json",
      dataType: "json",
      data: data ? JSON.stringify(data) : undefined,
      beforeSend: function (xhr) {
        const token = Auth.getToken();
        if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
        if (method !== "GET") Utils.block();
      },
      success: function (response) {
        if (onSuccess) onSuccess(response);
      },
      error: function (xhr) {
        RestClient.handleError(xhr, url, onError);
      },
      complete: function () {
        if (method !== "GET") Utils.unblock();
      }
    });
  },

  handleError: function (xhr, url, onError) {
    let message = "Unexpected error (" + xhr.status + ").";
    if (xhr.status === 0) message = "Cannot reach the server. Is the backend running?";
    if (xhr.responseJSON && xhr.responseJSON.error) message = xhr.responseJSON.error;

    if (xhr.status === 401 && url !== "auth/login") {
      if (Auth.getToken()) toastr.warning("Your session has expired. Please log in again.");
      Auth.clear();
      Auth.goToLogin();
      return;
    }
    if (xhr.status === 403) {
      toastr.error("You do not have permission to do this.");
      return;
    }
    if (onError) {
      onError(message, xhr);
    } else {
      toastr.error(message);
    }
  }
};
