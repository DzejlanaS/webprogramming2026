const DashboardService = {
  get: function (onSuccess, onError) {
    RestClient.get("dashboard", onSuccess, onError);
  }
};
